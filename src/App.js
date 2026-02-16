import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import store from "./store";
import { CartProvider } from "./CartContext";

import AdminNav from "./AdminComponents/AdminNav";
import UserNav from "./UserComponents/UserNav";
import Login from "./Components/Login";
import HomePage from "./Components/HomePage";
import Signup from "./Components/Signup";
import ForgotPassword from "./Components/ForgotPassword";
import Dashboard from "./AdminComponents/Dashboard";
import PetForm from "./AdminComponents/PetForm";
import AdminViewPets from "./AdminComponents/AdminViewPets";
import AdminViewReviews from "./AdminComponents/AdminViewReviews";
import OrderPlaced from "./AdminComponents/OrderPlaced";
import ErrorPage from "./Components/ErrorPage";
import PrivateRoute from "./Components/PrivateRoute";

// Import User Components
import UserViewPets from "./UserComponents/UserViewPets";
import UserViewOrders from "./UserComponents/UserViewOrders";
import UserReview from "./UserComponents/UserReview";
import UserMyReview from "./UserComponents/UserMyReview";
import Checkout from "./UserComponents/Checkout";

const queryClient = new QueryClient();

const NavigationWrapper = () => {
    const location = useLocation();
    const role = localStorage.getItem("userRole");
    // Don't show Navbar on Login, Root, Signup, or Forgot Password
    const authRoutes = ["/", "/login", "/signup", "/forgot-password"];

    if (authRoutes.includes(location.pathname)) return null;

    if (role === "Admin") return <AdminNav />;
    if (role === "User") return <UserNav />;
    return null;
};

function App() {
    return (
        <Provider store={store}>
            <QueryClientProvider client={queryClient}>
                <CartProvider>
                    <Router>
                        <NavigationWrapper />
                        <Routes>
                            {/* LOGIN IS NOW THE LANDING PAGE */}
                            <Route path="/" element={<Login />} />
                            <Route path="/login" element={<Login />} />

                            <Route path="/home" element={<PrivateRoute allowedRole="User"><HomePage /></PrivateRoute>} />

                            {/* User Workflow Routes */}
                            <Route path="/user/pets" element={<PrivateRoute allowedRole="User"><UserViewPets /></PrivateRoute>} />
                            <Route path="/user/orders" element={<PrivateRoute allowedRole="User"><UserViewOrders /></PrivateRoute>} />
                            <Route path="/user/orders" element={<PrivateRoute allowedRole="User"><UserViewOrders /></PrivateRoute>} />
                            <Route path="/user/reviews" element={<PrivateRoute allowedRole="User"><UserMyReview /></PrivateRoute>} />
                            <Route path="/user/review/:petId" element={<PrivateRoute allowedRole="User"><UserReview /></PrivateRoute>} />
                            <Route path="/user/checkout" element={<PrivateRoute allowedRole="User"><Checkout /></PrivateRoute>} />
                            <Route path="/user/checkout" element={<PrivateRoute allowedRole="User"><Checkout /></PrivateRoute>} />

                            <Route path="/admin-home" element={<PrivateRoute allowedRole="Admin"><HomePage /></PrivateRoute>} />
                            <Route path="/add-pet" element={<PrivateRoute allowedRole="Admin"><PetForm /></PrivateRoute>} />
                            <Route path="/edit-pet/:id" element={<PrivateRoute allowedRole="Admin"><PetForm editMode={true} /></PrivateRoute>} />
                            <Route path="/admin-view-pets" element={<PrivateRoute allowedRole="Admin"><AdminViewPets /></PrivateRoute>} />
                            <Route path="/admin-orders" element={<PrivateRoute allowedRole="Admin"><OrderPlaced /></PrivateRoute>} />
                            <Route path="/admin-reviews" element={<PrivateRoute allowedRole="Admin"><AdminViewReviews /></PrivateRoute>} />
                            <Route path="/signup" element={<Signup />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/admin-dashboard" element={<PrivateRoute allowedRole="Admin"><Dashboard /></PrivateRoute>} />

                            <Route path="*" element={<ErrorPage />} />
                        </Routes>
                        <ToastContainer position="top-right" autoClose={2000} />
                    </Router>
                </CartProvider>
            </QueryClientProvider>
        </Provider>
    );
}

export default App;