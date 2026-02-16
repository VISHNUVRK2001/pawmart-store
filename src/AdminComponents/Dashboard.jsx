import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../apiConfig';
import './Dashboard.css';

const Dashboard = () => {
    const [stats, setStats] = useState({
        users: 0,
        pets: 0,
        orders: 0,
        reviews: 0
    });
    const [usersList, setUsersList] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch all data in parallel
                const [usersRes, petsRes, ordersRes, reviewsRes] = await Promise.all([
                    axios.get(`${API_URL}/users`),
                    axios.get(`${API_URL}/pets`),
                    axios.get(`${API_URL}/orders`),
                    axios.get(`${API_URL}/reviews`)
                ]);


                const customers = usersRes.data;

                setStats({
                    users: customers.length,
                    pets: petsRes.data.length,
                    orders: ordersRes.data.length,
                    reviews: reviewsRes.data.length
                });

                setUsersList(customers);

            } catch (error) {
                console.error("Error fetching dashboard data:", error);
                // Optionally handle error (toast)
            }
        };

        fetchData();
    }, []);

    return (
        <div className="dashboard-main">
            <div className="dashboard-content">
                <header className="dashboard-header">
                    <h1>Admin Dashboard</h1>
                    <div className="header-underline"></div>
                </header>

                <div className="stats-container">
                    <div className="stat-card card-users">
                        <h3>Total Users</h3>
                        <p>{stats.users}</p>
                    </div>
                    <div className="stat-card card-pets">
                        <h3>Total Pets</h3>
                        <p>{stats.pets}</p>
                    </div>
                    <div className="stat-card card-orders">
                        <h3>Total Orders</h3>
                        <p>{stats.orders}</p>
                    </div>
                    <div className="stat-card card-reviews">
                        <h3>Total Reviews</h3>
                        <p>{stats.reviews}</p>
                    </div>
                </div>

                <section className="user-list-section">
                    <h2 className="list-title">Users List</h2>
                    <div className="table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Mobile Number</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usersList.map((user, index) => (
                                    <tr key={index}>
                                        <td>{user.userName}</td>
                                        <td>{user.email}</td>
                                        <td>{user.mobile}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;