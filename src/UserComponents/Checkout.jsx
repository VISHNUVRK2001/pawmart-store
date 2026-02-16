import React, { useState } from 'react';
import { useCart } from '../CartContext';
import { useNavigate } from 'react-router-dom';
import './Checkout.css';

import API_URL from '../apiConfig';

const Checkout = () => {
    const { cart, setCart } = useCart();
    const navigate = useNavigate();
    const [showSuccess, setShowSuccess] = useState(false);
    const [details, setDetails] = useState({ shipping: '', billing: '' });

    const totalAmount = cart.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        console.log("Cart Items:", cart); // DEBUG LOG
        const userId = localStorage.getItem('userId') || '2';
        const userName = localStorage.getItem('userName') || 'demouser';

        if (details.shipping && details.billing) {
            try {
                // 1. Create Order Object (Matching Backend Schema)
                const orderPayload = {
                    userId: userId,
                    orderItems: cart.map(item => ({
                        dog: item, // Embed full object for json-server compatibility
                        quantity: item.quantity || 1
                    })),
                    shippingAddress: details.shipping,
                    billingAddress: details.billing,
                    totalAmount: totalAmount,
                    orderDate: new Date().toISOString(),
                    orderStatus: "Pending"
                };
                console.log("Order Payload:", orderPayload); // DEBUG LOG

                // 2. Save Order to DB
                const response = await fetch(`${API_URL}/orders`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderPayload)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to place order');
                }

                // Success
                setShowSuccess(true);
                setCart([]); // Clear cart locally
            } catch (error) {
                console.error("Error placing order:", error);
                alert(`Failed to place order: ${error.message}`);
            }
        }
    };

    return (
        <div className="checkout-page">
            <div className="checkout-container">
                <h1 className="checkout-title">Order Confirmation</h1>

                <div className="invoice-section">
                    <h3 className="section-title">Invoice</h3>
                    <div className="invoice-items">
                        {cart.length === 0 ? (
                            <p className="empty-cart-msg">No items in invoice.</p>
                        ) : (
                            cart.map((item, idx) => (
                                <div key={idx} className="invoice-item">
                                    <p className="item-name">{item.dogName}</p>
                                    <p className="item-qty">Quantity: {item.quantity || 1}</p>
                                    <p className="item-price">Price: ₹{item.price}</p>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="total-row">
                        <span>Total Amount: </span>
                        <span className="total-val">₹{totalAmount}</span>
                    </div>
                </div>

                <form className="details-section" onSubmit={handlePlaceOrder}>
                    <h3 className="section-title">Enter Shipping Details</h3>
                    <div className="input-group">
                        <label>Shipping Address:</label>
                        <input
                            type="text"
                            placeholder="Enter shipping address"
                            required
                            onChange={(e) => setDetails({ ...details, shipping: e.target.value })}
                        />
                    </div>
                    <div className="input-group">
                        <label>Billing Address:</label>
                        <input
                            type="text"
                            placeholder="Enter billing address"
                            required
                            onChange={(e) => setDetails({ ...details, billing: e.target.value })}
                        />
                    </div>
                    <button type="submit" className="btn-place-order">Place Order</button>
                </form>
            </div>

            {showSuccess && (
                <div className="modal-overlay">
                    <div className="success-modal">
                        <p>🥳 Order placed successfully!</p>
                        <button onClick={() => navigate('/home')}>Continue Shopping</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Checkout;