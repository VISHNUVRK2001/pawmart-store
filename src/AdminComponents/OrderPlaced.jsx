import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../apiConfig';
import './OrderPlaced.css';

const OrderPlaced = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [orders, setOrders] = useState([]);
    const [selectedOrderItems, setSelectedOrderItems] = useState(null);
    const [users, setUsers] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [ordersRes, usersRes] = await Promise.all([
                axios.get(`${API_URL}/orders`),
                axios.get(`${API_URL}/users`)
            ]);

            // Create User Map
            const userMap = {};
            usersRes.data.forEach(user => {
                userMap[user.id] = user.userName;
            });
            setUsers(userMap);

            // Sort orders
            const sortedOrders = ordersRes.data.sort((a, b) => new Date(b.orderDate || b.createdAt || Date.now()) - new Date(a.orderDate || a.createdAt || Date.now()));
            setOrders(sortedOrders);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await axios.patch(`${API_URL}/orders/${id}`, { orderStatus: newStatus });
            setOrders(orders.map(order =>
                order.id === id ? { ...order, orderStatus: newStatus } : order
            ));
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const filteredOrders = orders.filter(order =>
        (order.id && order.id.toString().includes(searchTerm)) ||
        (users[order.userId] || order.userName || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="admin-orders-container">
            <h1 className="admin-orders-title">Orders Placed</h1>

            <div className="admin-controls">
                <input
                    type="text"
                    placeholder="Search orders..."
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="admin-orders-list">
                {filteredOrders.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#718096' }}>No orders found.</p>
                ) : (
                    filteredOrders.map((order) => (
                        <div key={order.id} className="admin-order-card">
                            <div className="order-details">
                                <h3>Order ID: {order.id}</h3>
                                <p><strong>User:</strong> {users[order.userId] || order.userName || 'Unknown'}</p>
                                <p><strong>Date:</strong> {new Date(order.orderDate || order.createdAt).toLocaleDateString()}</p>
                                <p><strong>Total Amount:</strong> ₹{order.totalAmount}</p>
                                <p><strong>Status:</strong> <span className={`status-${order.orderStatus || order.status || "Pending"}`}>{order.orderStatus || order.status || "Pending"}</span></p>
                                <p><strong>Shipping:</strong> {order.shippingAddress || order.shipTo}</p>
                                <p><strong>Billing:</strong> {order.billingAddress || order.billTo}</p>
                            </div>

                            <div className="admin-order-actions">
                                <div className="status-update">
                                    <span>Update Status:</span>
                                    <select
                                        value={order.orderStatus || order.status || "Pending"}
                                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Accepted">Accepted</option>
                                        <option value="Dispatched">Dispatched</option>
                                        <option value="OutForDelivery">OutForDelivery</option>
                                        <option value="Delivered">Delivered</option>
                                    </select>
                                </div>
                                <div className="action-buttons">
                                    <button className="btn-view-items" onClick={() => setSelectedOrderItems(order.orderItems)}>View Items</button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* View Items Modal */}
            {selectedOrderItems && (
                <div className="modal-overlay" onClick={() => setSelectedOrderItems(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Order Items</h3>
                            <span className="close-modal" onClick={() => setSelectedOrderItems(null)}>×</span>
                        </div>
                        <div className="modal-body">
                            {selectedOrderItems.map((item, idx) => (
                                <div key={idx} className="order-item-row" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                                    <img src={item.dog.image || item.dog.coverImage} alt={item.dog.dogName} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontWeight: 'bold', margin: 0 }}>{item.dog.dogName}</p>
                                        <p style={{ margin: 0, fontSize: '0.9em', color: '#666' }}>Qty: {item.quantity || 1} x ₹{item.dog.price || item.price}</p>
                                    </div>
                                    <p style={{ fontWeight: 'bold' }}>₹{((item.dog.price || item.price) * (item.quantity || 1))}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderPlaced;