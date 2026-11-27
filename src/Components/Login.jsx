import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import localApi from '../services/localApi';
import './Login.css';
import coverImg from '../assets/images/pawmartcover.png';
import logo from '../assets/images/logo.jpg';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showDemoCredentials, setShowDemoCredentials] = useState(true);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const handleFillCredentials = (type) => {
        if (type === 'admin') {
            setEmail('demoadmin');
            setPassword('password123');
        } else {
            setEmail('demouser');
            setPassword('password123');
        }
        setErrors({});
        toast.info(`Filled ${type === 'admin' ? 'Admin' : 'User'} credentials!`, {
            autoClose: 1500
        });
    };

    const validate = () => {
        let tempErrors = {};
        if (!email.trim()) tempErrors.email = "Email or Username is required";
        if (!password.trim()) tempErrors.password = "Password is required";
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (validate()) {
            try {
                // Fetch ALL users
                const response = await localApi.get('/users');
                const allUsers = response.data;
                const inputIdentifier = email.trim().toLowerCase();

                // Support login by either email or userName (case-insensitive) and strict password
                const user = allUsers.find(u =>
                    (
                        (u.email && u.email.toLowerCase() === inputIdentifier) ||
                        (u.userName && u.userName.toLowerCase() === inputIdentifier) ||
                        (u.username && u.username.toLowerCase() === inputIdentifier)
                    ) &&
                    u.password === password.trim()
                );

                if (user) {
                    localStorage.setItem("userRole", user.role);
                    localStorage.setItem("userName", user.userName);
                    localStorage.setItem("userId", user.id);

                    toast.success("Login Successful!");

                    // Direct navigation based on db.json role
                    if (user.role === "Admin") {
                        navigate('/admin-dashboard');
                    } else {
                        navigate('/home');
                    }

                    // Refresh to update Navbar - Not needed as useLocation in App.js handles it
                    // window.location.reload();
                } else {
                    // This will trigger if the email/password combination isn't found
                    toast.error("Invalid credentials");
                }
            } catch (err) {
                console.error("Login Error:", err);
                toast.error(err.response?.data?.message || err.message || "Login failed");
            }
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-card">
                <div className="login-left">
                    <img src={coverImg} alt="Cover" className="cover-img" />
                </div>
                <div className="login-right">
                    <div className="login-inner-content">
                        <img src={logo} alt="Logo" className="logo-circle" />
                        <h1 className="brand-title">PawMart</h1>
                        <p className="login-subtitle">Login</p>

                        <form onSubmit={handleLogin} className="login-form">
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="Email or Username"
                                    value={email}
                                    onChange={e => {
                                        setEmail(e.target.value);
                                        if (errors.email) setErrors({ ...errors, email: null });
                                    }}
                                />
                                {errors.email && <span className="error-msg">{errors.email}</span>}
                            </div>
                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password"
                                    value={password}
                                    onChange={e => {
                                        setPassword(e.target.value);
                                        if (errors.password) setErrors({ ...errors, password: null });
                                    }}
                                />
                                <button
                                    type="button"
                                    className="password-toggle-icon"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                            <circle cx="12" cy="12" r="3"></circle>
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                            <line x1="1" y1="1" x2="23" y2="23"></line>
                                        </svg>
                                    )}
                                </button>
                                {errors.password && <span className="error-msg">{errors.password}</span>}
                            </div>
                            <div className="forgot-pw">
                                <Link to="/forgot-password">Forgot Password?</Link>
                            </div>
                            <button type="submit" className="login-btn">Login</button>
                        </form>
                        <p className="login-footer">Don't have an account? <Link to="/signup">Signup</Link></p>
                    </div>
                </div>
            </div>

            {/* Guest Demo Credentials Floating Responsive Popup */}
            {showDemoCredentials ? (
                <div className="demo-credentials-popup" aria-label="Demo Credentials">
                    <div className="demo-popup-header">
                        <div className="demo-popup-title">
                            <span className="demo-icon">🔑</span>
                            <span>Guest Demo Logins</span>
                        </div>
                        <button
                            type="button"
                            className="demo-close-btn"
                            onClick={() => setShowDemoCredentials(false)}
                            title="Minimize demo credentials"
                            aria-label="Minimize"
                        >
                            ✕
                        </button>
                    </div>
                    <p className="demo-popup-subtitle">Click a role to auto-fill credentials:</p>
                    <div className="demo-accounts-list">
                        <div className="demo-account-card" onClick={() => handleFillCredentials('user')}>
                            <div className="demo-card-info">
                                <span className="demo-badge user-badge">Customer (User)</span>
                                <div className="demo-cred-row">
                                    <span>User:</span> <code>demouser</code>
                                </div>
                                <div className="demo-cred-row">
                                    <span>Pass:</span> <code>password123</code>
                                </div>
                            </div>
                            <button type="button" className="demo-autofill-btn">Auto Fill</button>
                        </div>

                        <div className="demo-account-card" onClick={() => handleFillCredentials('admin')}>
                            <div className="demo-card-info">
                                <span className="demo-badge admin-badge">Store Admin</span>
                                <div className="demo-cred-row">
                                    <span>User:</span> <code>demoadmin</code>
                                </div>
                                <div className="demo-cred-row">
                                    <span>Pass:</span> <code>password123</code>
                                </div>
                            </div>
                            <button type="button" className="demo-autofill-btn">Auto Fill</button>
                        </div>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    className="demo-minimized-badge"
                    onClick={() => setShowDemoCredentials(true)}
                    title="View Demo Credentials"
                >
                    🔑 Demo Logins
                </button>
            )}
        </div>
    );
};

export default Login;