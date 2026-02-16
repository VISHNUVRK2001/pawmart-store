import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../userSlice';
import { useCart } from '../CartContext';
import './UserNav.css';

const UserNav = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { cart, clearCart } = useCart();
    const [user, setUser] = useState({ name: '', role: '' });

    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [showCartDropdown, setShowCartDropdown] = useState(false);

    console.log("UserNav Rendered. showLogoutModal:", showLogoutModal); // DEBUG LOG

    const handleClearCart = () => {
        clearCart();
    };

    const handleCheckout = () => {
        setShowCartDropdown(false);
        navigate('/user/checkout');
    };

    // Reference Image 3: "demouser / User", Links: Home, Pets, Review, Cart Icon, Logout
    // Submenu for Pets: View Pets, My Orders (Wait, image 3 description says: "Pets (with View Pets and My Orders dropdown)")

    useEffect(() => {
        const name = localStorage.getItem('userName') || 'demouser';
        const role = localStorage.getItem('userRole') || 'User';
        setUser({ name, role });
    }, []);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        dispatch(logout());
        localStorage.clear();
        navigate('/login');
    };

    const cancelLogout = () => {
        setShowLogoutModal(false);
    };

    return (
        <>
            <nav className="user-nav">
                <div className="user-nav-brand">
                    <h1>PawMart</h1>
                </div>

                <div className="user-nav-links">
                    <div className="user-info">
                        {user.name} / {user.role}
                    </div>
                    <Link to="/home" className="nav-link">Home</Link>

                    <div className="nav-dropdown">
                        <span className="nav-link">Pets</span>
                        <div className="dropdown-content">
                            <Link to="/user/pets">View Pets</Link>
                            <Link to="/user/orders">My Orders</Link>
                        </div>
                    </div>

                    <Link to="/user/reviews" className="nav-link">Review</Link>

                    <div className="cart-link-wrapper">
                        <div className="nav-link cart-icon" onClick={() => setShowCartDropdown(!showCartDropdown)}>
                            🛒
                            {cart.length > 0 && (
                                <span className="cart-count">
                                    {cart.reduce((total, item) => total + (item.quantity || 1), 0)}
                                </span>
                            )}
                        </div>

                        {showCartDropdown && (
                            <div className="cart-dropdown">
                                <div className="cart-dropdown-header">
                                    <h3>Your Cart</h3>
                                    <span className="close-cart" onClick={() => setShowCartDropdown(false)}>×</span>
                                </div>
                                <div className="cart-items-list">
                                    {cart.length === 0 ? (
                                        <p className="empty-cart-text">Your cart is empty.</p>
                                    ) : (
                                        cart.map((item, index) => (
                                            <div key={index} className="cart-dropdown-item">
                                                <div className="cart-item-info">
                                                    <h4>{item.dogName}</h4>
                                                    <p>Quantity: {item.quantity || 1}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="cart-dropdown-actions">
                                    <button className="btn-clear-cart" onClick={handleClearCart}>Clear Cart</button>
                                    <button className="btn-checkout-cart" onClick={handleCheckout}>Checkout</button>
                                </div>
                            </div>
                        )}
                    </div>

                    <button className="logout-btn" onClick={handleLogoutClick}>Logout</button>
                </div>
            </nav>

            {/* Logout Modal */}
            {showLogoutModal && (
                <div className="logout-modal-overlay">
                    <div className="logout-modal-content">
                        <h3>Confirm Logout</h3>
                        <p>Are you sure you want to log out?</p>
                        <div className="logout-modal-actions">
                            <button className="btn-cancel-logout" onClick={cancelLogout}>Cancel</button>
                            <button className="btn-confirm-logout" onClick={confirmLogout}>Logout</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default UserNav;
