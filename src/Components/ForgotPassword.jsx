import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import API_URL from '../apiConfig';
import './ForgotPassword.css';
import logo from '../assets/images/logo.jpg';
import forgotImg from '../assets/images/forgotPassword.png';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(''); // OTP State
    const [showOtpInput, setShowOtpInput] = useState(false); // Toggle OTP Input
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isVerified, setIsVerified] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Step 1: Send OTP
    const handleSendOtp = async () => {
        if (!email) {
            toast.error("Please enter your email");
            return;
        }
        setLoading(true);
        try {
            await axios.post(`${API_URL}/send-otp`, { email });
            toast.success("OTP sent to your email!");
            setShowOtpInput(true);
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || "Failed to send OTP";
            const errorDetails = error.response?.data?.error ? `: ${error.response.data.error}` : "";
            toast.error(msg + errorDetails);
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify OTP
    const handleVerifyOtp = async () => {
        if (!otp) {
            toast.error("Please enter the OTP");
            return;
        }
        try {
            await axios.post(`${API_URL}/verify-otp`, { email, otp });
            setIsVerified(true);
            toast.success("OTP Verified! Please enter new password.");
        } catch (error) {
            toast.error("Invalid OTP");
        }
    };

    // Step 3: Reset Password
    const handleReset = async () => {
        if (!newPassword || !confirmPassword) {
            toast.error("Please fill all fields");
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        try {
            // Fetch user to get ID (needed for JSON Server PATCH)
            const userRes = await axios.get(`${API_URL}/users?email=${email}`);
            if (userRes.data.length === 0) throw new Error("User not found");
            const userId = userRes.data[0].id;

            // Update Password
            await axios.patch(`${API_URL}/users/${userId}`, {
                password: newPassword
            });
            toast.success("Password reset successful! Please login.");
            navigate('/login');
        } catch (error) {
            console.error(error);
            toast.error("Failed to reset password");
        }
    };

    return (
        <div className="forgot-container">
            <div className="forgot-card">
                <div className="forgot-left">
                    <img src={logo} alt="Logo" className="forgot-logo" />
                    <h1 role="heading">Forgot Password</h1>
                    <p>Enter your email to receive an OTP.</p>

                    <div className="input-group">
                        <input
                            type="email"
                            placeholder="example@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={showOtpInput || isVerified}
                        />
                        {!showOtpInput && !isVerified && (
                            <button
                                className="verify-btn"
                                onClick={handleSendOtp}
                                disabled={loading}
                            >
                                {loading ? 'Sending...' : 'Send OTP'}
                            </button>
                        )}
                    </div>

                    {showOtpInput && !isVerified && (
                        <div className="input-group">
                            <input
                                type="text"
                                placeholder="Enter 6-digit OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                            <button className="verify-btn" onClick={handleVerifyOtp}>Verify OTP</button>
                        </div>
                    )}

                    {isVerified && (
                        <>
                            <div className="input-group">
                                <input
                                    type="password"
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <input
                                    type="password"
                                    placeholder="Re-enter new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>

                            <button className="reset-btn" onClick={handleReset}>Reset Password</button>
                        </>
                    )}

                    <Link to="/login" className="back-link">Remembered your password? Login</Link>
                </div>
                <div className="forgot-right">
                    <img src={forgotImg} alt="Illustration" />
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;