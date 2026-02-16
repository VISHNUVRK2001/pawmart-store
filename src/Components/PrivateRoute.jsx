import React from 'react';
import { Navigate } from 'react-router-dom';
import ErrorPage from './ErrorPage';

const PrivateRoute = ({ children, allowedRole }) => {
    const userName = localStorage.getItem("userName");
    const userRole = localStorage.getItem("userRole");

    // If not logged in, redirect to login
    if (!userName) {
        return <Navigate to="/login" />;
    }

    // If logged in but wrong role, show Error Page (Access Denied)
    if (allowedRole && userRole !== allowedRole) {
        return <ErrorPage />;
    }

    return children;
};

export default PrivateRoute;