import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import API_URL from '../apiConfig';
import './Login.css'; // Uses Login styles for consistency
import coverImg from '../assets/images/pawmartcover.png';
import logo from '../assets/images/logo.jpg';

const Signup = () => {
    const [formData, setFormData] = useState({
        userName: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
        role: '' // Default empty to match "Select Role" placeholder
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const validate = () => {
        let errs = {};
        // More robust email regex
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        const mobileRegex = /^[0-9]{10}$/;

        if (!formData.userName.trim()) errs.userName = "User Name is required";

        if (!formData.email.trim()) errs.email = "Email is required";
        else if (!emailRegex.test(formData.email.trim())) errs.email = "Please enter a valid email";

        if (!formData.mobile.trim()) errs.mobile = "Mobile number is required";
        else if (!mobileRegex.test(formData.mobile.trim())) errs.mobile = "Mobile number must be 10 digits";

        if (!formData.password.trim()) errs.password = "Password is required";
        else if (formData.password.trim().length < 6) errs.password = "Password must be at least 6 characters";

        if (!formData.confirmPassword.trim()) errs.confirmPassword = "Confirm Password is required";
        else if (formData.confirmPassword !== formData.password) errs.confirmPassword = "Passwords do not match";

        if (!formData.role) errs.role = "Role is required";

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        if (validate()) {
            try {
                // Force lowercase for consistency
                const userEmail = formData.email.trim().toLowerCase();

                const checkUrl = `${API_URL}/users?email=${userEmail}`;
                console.log("Checking User URL:", checkUrl); // DEBUG LOG
                try {
                    const checkRes = await axios.get(checkUrl);
                    if (checkRes.data.length > 0) {
                        toast.error("User already exists");
                        return;
                    }
                } catch (checkErr) {
                    console.error("User Check Failed:", checkErr);
                    // Proceed anyway? Or fail? Let's log and maybe proceed or fail based on 404 vs 500
                    if (checkErr.response && checkErr.response.status === 404) {
                        console.warn("User check endpoint not found (404). Proceeding with signup?");
                        // If we proceed, we might create duplicate if backend doesn't check
                    } else {
                        // Network error or other
                        throw checkErr;
                    }
                }

                const userData = {
                    userName: formData.userName.trim(),
                    email: userEmail,
                    mobile: formData.mobile.trim(),
                    password: formData.password.trim(),
                    role: formData.role
                };

                await axios.post(`${API_URL}/users`, userData);
                toast.success("Signup Successful! Please Login.");
                navigate('/login');
            } catch (err) {
                console.error("Signup Error:", err);
                toast.error(err.response?.data?.message || err.message || "Signup failed");
            }
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-card" style={{ height: 'auto', minHeight: '650px' }}>
                <div className="login-left"><img src={coverImg} alt="PawMart" className="cover-img" /></div>
                <div className="login-right">
                    <div className="login-inner-content">
                        <img src={logo} alt="Logo" className="logo-circle" />
                        <h1 className="brand-title">PawMart</h1>
                        <p className="login-subtitle">Signup</p>
                        <form onSubmit={handleSignup} className="login-form">
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="User Name"
                                    value={formData.userName}
                                    onChange={e => {
                                        setFormData({ ...formData, userName: e.target.value });
                                        if (errors.userName) setErrors({ ...errors, userName: null });
                                    }}
                                />
                                {errors.userName && <span className="error-msg">{errors.userName}</span>}
                            </div>
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="Email"
                                    value={formData.email}
                                    onChange={e => {
                                        setFormData({ ...formData, email: e.target.value });
                                        if (errors.email) setErrors({ ...errors, email: null });
                                    }}
                                />
                                {errors.email && <span className="error-msg">{errors.email}</span>}
                            </div>
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="Mobile"
                                    value={formData.mobile}
                                    onChange={e => {
                                        setFormData({ ...formData, mobile: e.target.value });
                                        if (errors.mobile) setErrors({ ...errors, mobile: null });
                                    }}
                                />
                                {errors.mobile && <span className="error-msg">{errors.mobile}</span>}
                            </div>
                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password"
                                    value={formData.password}
                                    onChange={e => {
                                        setFormData({ ...formData, password: e.target.value });
                                        if (errors.password) setErrors({ ...errors, password: null });
                                    }}
                                />
                                <button
                                    type="button"
                                    className="password-toggle-icon"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                                    )}
                                </button>
                                {errors.password && <span className="error-msg">{errors.password}</span>}
                            </div>
                            <div className="input-group">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirm Password"
                                    value={formData.confirmPassword}
                                    onChange={e => {
                                        setFormData({ ...formData, confirmPassword: e.target.value });
                                        if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null });
                                    }}
                                />
                                <button
                                    type="button"
                                    className="password-toggle-icon"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                                    )}
                                </button>
                                {errors.confirmPassword && <span className="error-msg">{errors.confirmPassword}</span>}
                            </div>
                            <div className="input-group">
                                <select
                                    className="role-select"
                                    value={formData.role}
                                    onChange={e => {
                                        setFormData({ ...formData, role: e.target.value });
                                        if (errors.role) setErrors({ ...errors, role: null });
                                    }}
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#4a5568', outline: 'none' }}
                                >
                                    <option value="">Select Role</option>
                                    <option value="User">User</option>
                                    <option value="Admin">Admin</option>
                                </select>
                                {errors.role && <span className="error-msg">{errors.role}</span>}
                            </div>
                            <button type="submit" className="login-btn">Submit</button>
                        </form>
                        <p className="login-footer">Already have an account? <Link to="/login">Login</Link></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;