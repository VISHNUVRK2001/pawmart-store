import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { clearUserInfo } from '../userSlice';
import './AdminNav.css';

const AdminNav = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userName = localStorage.getItem("userName");
    const userRole = localStorage.getItem("userRole");

    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        localStorage.clear();
        dispatch(clearUserInfo());
        navigate("/login");
        window.location.reload();
    };

    const cancelLogout = () => {
        setShowLogoutModal(false);
    };

    return (
        <>
            <nav className="navbar-container">
                <div className="navbar-brand-text">PawMart</div>
                <div className="navbar-right">
                    <span className="navbar-profile-info">
                        {userName} / {userRole}
                    </span>
                    <div className="navbar-links-group">
                        <Link to="/admin-home" className="nav-link">Home</Link>
                        <Link to="/admin-dashboard" className="nav-link">Dashboard</Link>
                        <div className="nav-dropdown">
                            <span className="nav-link">Pets</span>
                            <div className="dropdown-menu">
                                <Link to="/add-pet">Add Pet</Link>
                                <Link to="/admin-view-pets">View Pets</Link>
                            </div>
                        </div>
                        <Link to="/admin-orders" className="nav-link">Orders</Link>
                        <Link to="/admin-reviews" className="nav-link">Reviews</Link>
                    </div>
                    <button className="navbar-btn-logout" onClick={handleLogout}>Logout</button>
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

export default AdminNav;