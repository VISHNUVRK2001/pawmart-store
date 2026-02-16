import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../apiConfig';
import { toast } from 'react-toastify';
import './UserViewOrders.css';

const UserViewOrders = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const fetchUserOrders = async () => {
            const userId = localStorage.getItem('userId') || '2';
            try {
                const response = await axios.get(`${API_URL}/orders?userId=${userId}`);

                // Calculate total if missing (Backward Compatibility)
                const ordersWithTotal = response.data.map(order => {
                    if (!order.totalAmount) {
                        const calculatedTotal = order.orderItems.reduce((sum, item) => {
                            const price = parseFloat(item.dog?.price || item.price || 0);
                            const qty = parseInt(item.quantity || 1);
                            return sum + (price * qty);
                        }, 0);
                        return { ...order, totalAmount: calculatedTotal };
                    }
                    return order;
                });

                // Sort by date descending
                const sortedOrders = ordersWithTotal.sort((a, b) => {
                    const dateA = new Date(a.orderDate || a.createdAt || a.date || Date.now());
                    const dateB = new Date(b.orderDate || b.createdAt || b.date || Date.now());
                    return dateB - dateA;
                });
                setOrders(sortedOrders);
            } catch (error) {
                console.error("Error fetching user orders:", error);
            }
        };

        fetchUserOrders();
    }, []);

    // Helper to format date safely
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            // Try handling DD/MM/YYYY format manualy if standard parse fails
            const parts = dateString.split('/');
            if (parts.length === 3) {
                // Assume DD/MM/YYYY
                return new Date(`${parts[1]}/${parts[0]}/${parts[2]}`).toLocaleDateString();
            }
            return dateString; // Return original string if parse fails
        }
        return date.toLocaleDateString();
    };


    const [selectedOrderForItems, setSelectedOrderForItems] = useState(null); // New State for Items Modal

    const [selectedOrderForTracking, setSelectedOrderForTracking] = useState(null);
    const [orderToCancel, setOrderToCancel] = useState(null);

    const handleConfirmCancel = async () => {
        if (!orderToCancel) return;
        try {
            // Restore Stock - Iterate through nested orderItems
            await Promise.all(orderToCancel.orderItems.map(async (item) => {
                try {
                    // Check if dog exists and has ID (it should be populated)
                    const dogId = item.dog.id || item.dog;
                    if (!dogId) return;

                    const petRes = await axios.get(`${API_URL}/pets/${dogId}`);
                    const currentStock = parseInt(petRes.data.stock) || 0;
                    const newStock = currentStock + (item.quantity || 1);
                    await axios.patch(`${API_URL}/pets/${dogId}`, { stock: newStock });
                } catch (err) {
                    console.error(`Failed to restore stock for pet ${item.dog}`, err);
                }
            }));

            // Delete Order
            await axios.delete(`${API_URL}/orders/${orderToCancel.id}`);
            toast.success("Order cancelled and stock restored!");

            // Update local state
            setOrders(prev => prev.filter(o => o.id !== orderToCancel.id));
            setOrderToCancel(null);
        } catch (error) {
            console.error("Error cancelling order:", error);
            toast.error("Failed to cancel order.");
        }
    };

    const orderStatuses = ["Pending", "Accepted", "Dispatched", "OutForDelivery", "Delivered"];

    const getStatusIndex = (status) => {
        return orderStatuses.indexOf(status);
    };

    return (
        <div className="order-history-container">
            <h1 className="history-title">Order History</h1>
            <div className="orders-list">
                {orders.length === 0 ? (
                    <p>No orders found.</p>
                ) : (
                    orders.map((order) => (
                        <div key={order.id} className="order-card">
                            <div className="order-header">
                                <h3>Order ID: {order.id}</h3>
                                <p className="order-status">Status: <span>{order.orderStatus || order.status || "Pending"}</span></p>
                                <p>Total: <strong>₹{order.totalAmount}</strong></p>
                                <p>Ship to: {order.shippingAddress || order.shipTo}</p>
                                <p>Bill to: {order.billingAddress || order.billTo}</p>
                                <p>Date: {formatDate(order.orderDate || order.createdAt || order.date)}</p>
                            </div>

                            <div className="order-actions">
                                <button className="btn-track" onClick={() => setSelectedOrderForTracking(order)}>Track Order</button>
                                <button className="btn-view" onClick={() => setSelectedOrderForItems(order)}>View Items</button>
                                <button className="btn-cancel" onClick={() => setOrderToCancel(order)}>Cancel Order</button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* View Items Modal */}
            {selectedOrderForItems && (
                <div className="tracking-modal-overlay" onClick={() => setSelectedOrderForItems(null)}>
                    <div className="items-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-items">
                            <h3>Order Items (ID: {selectedOrderForItems.id})</h3>
                            <span className="close-items-btn" onClick={() => setSelectedOrderForItems(null)}>×</span>
                        </div>
                        <div className="items-list-modal">
                            {selectedOrderForItems.orderItems.map((item, idx) => (
                                <div key={idx} className="item-row-modal">
                                    <img src={item.dog.image} alt={item.dog.dogName} className="item-img-modal" />
                                    <div className="item-details-modal">
                                        <h4>{item.dog.dogName}</h4>
                                        <p>Price: ₹{item.dog.price || item.price}</p>
                                        <p>Qty: {item.quantity || 1}</p>
                                    </div>
                                    <p className="item-total-modal">Subtotal: ₹{(item.dog.price || item.price) * (item.quantity || 1)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="modal-footer-items">
                            <h3>Total: ₹{selectedOrderForItems.totalAmount}</h3>
                        </div>
                    </div>
                </div>
            )}

            {/* Tracking Modal */}
            {selectedOrderForTracking && (
                <div className="tracking-modal-overlay" onClick={() => setSelectedOrderForTracking(null)}>
                    <div className="tracking-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-track">
                            <h3>Order Tracking</h3>
                            <span className="close-track-btn" onClick={() => setSelectedOrderForTracking(null)}>×</span>
                        </div>
                        <div className="progress-track">
                            {/* ... existing tracking logic ... */}
                            <div className="progress-fill" style={{ width: `${(getStatusIndex(selectedOrderForTracking.orderStatus || selectedOrderForTracking.status || "Pending") / (orderStatuses.length - 1)) * 100}%` }}></div>
                            {orderStatuses.map((status, index) => {
                                const currentIndex = getStatusIndex(selectedOrderForTracking.orderStatus || selectedOrderForTracking.status || "Pending");
                                let stepClass = "step";
                                if (index <= currentIndex) stepClass += " completed";
                                if (index === currentIndex) stepClass += " active";

                                return (
                                    <div key={status} className={stepClass}>
                                        <div className="circle"></div>
                                        <div className="step-label">{status}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
            {/* Cancel Confirmation Modal */}
            {orderToCancel && (
                <div className="tracking-modal-overlay">
                    <div className="cancel-modal-content">
                        <h3>Are you sure to cancel this order?</h3>
                        <div className="cancel-actions">
                            <button className="btn-confirm-cancel" onClick={handleConfirmCancel}>Yes, Cancel Order</button>
                            <button className="btn-deny-cancel" onClick={() => setOrderToCancel(null)}>No</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserViewOrders;