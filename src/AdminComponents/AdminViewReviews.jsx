import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../apiConfig';
import './AdminViewReviews.css';

const AdminViewReviews = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState("desc");
    const [reviews, setReviews] = useState([]);
    const [selectedPet, setSelectedPet] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [reviewsRes, petsRes, usersRes] = await Promise.all([
                    axios.get(`${API_URL}/reviews`),
                    axios.get(`${API_URL}/pets`),
                    axios.get(`${API_URL}/users`)
                ]);

                const reviewsData = reviewsRes.data;
                const petsData = petsRes.data;
                const usersData = usersRes.data;

                // Backend now populates dog and user, so no need to manual map if they exist
                const mergedReviews = reviewsData.map(review => {
                    const pet = review.dog || petsData.find(p => p.id === review.petId);
                    const user = review.user || usersData.find(u => String(u.id) === String(review.userId));

                    // Handle populated fields vs controller-mapped fields
                    const petStock = pet ? pet.stock : 'N/A';
                    const petImg = pet ? pet.image : '';
                    const uRole = user ? user.role : 'User';

                    return {
                        ...review,
                        petName: pet ? pet.dogName : 'Unknown Pet',
                        petBreed: pet ? pet.breed : '',
                        petImage: petImg,
                        petDetails: { ...pet, stock: petStock, image: petImg }, // Normalize for modal
                        userName: user ? (user.username || user.userName) : 'Unknown User',
                        userEmail: user ? user.email : 'N/A',
                        userMobile: user ? (user.mobile || user.mobileNumber) : 'N/A',
                        userRole: uRole,
                        text: review.reviewText || review.text
                    };
                });

                setReviews(mergedReviews);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, []);

    // Filter Logic
    const filteredReviews = reviews.filter(r =>
        (r.petName && r.petName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.text && r.text.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.userName && r.userName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Sort Logic
    const sortedReviews = [...filteredReviews].sort((a, b) => {
        if (sortOrder === 'rating-desc') return b.rating - a.rating;
        if (sortOrder === 'rating-asc') return a.rating - b.rating;

        // Parse dates DD/MM/YYYY
        if (!a.date || !b.date) return 0;

        const datePartA = a.date.split('/');
        const datePartB = b.date.split('/');

        // Basic validation
        if (datePartA.length !== 3 || datePartB.length !== 3) return 0;

        const dateA = new Date(`${datePartA[2]}-${datePartA[1]}-${datePartA[0]}`);
        const dateB = new Date(`${datePartB[2]}-${datePartB[1]}-${datePartB[0]}`);

        if (sortOrder === 'asc') return dateA - dateB;
        return dateB - dateA;
    });

    return (
        <div className="admin-reviews-page">
            <h1 className="page-title">View Reviews</h1>
            <div className="filter-bar">
                <input
                    type="text"
                    placeholder="Search reviews..."
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                    className="category-select"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                >
                    <option value="desc">Sort by Date: Descending</option>
                    <option value="asc">Sort by Date: Ascending</option>
                    <option value="rating-desc">Sort by Rating: High to Low</option>
                    <option value="rating-asc">Sort by Rating: Low to High</option>
                </select>
            </div>

            <div className="reviews-grid">
                {sortedReviews.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#666', width: '100%' }}>No reviews found.</p>
                ) : (
                    sortedReviews.map(r => (
                        <div key={r._id || r.id} className="review-admin-card">
                            <h3>{r.petName} <span style={{ fontSize: '0.8em', color: '#666' }}>({r.petBreed})</span></h3>
                            <div className="stars">{"★".repeat(r.rating)}</div>
                            <p className="date">Date: {r.date}</p>
                            <p className="content">"{r.text}"</p>
                            <div className="btns">
                                <button className="btn-pet" onClick={() => setSelectedPet(r.petDetails)}>View Pet</button>
                                <button className="btn-profile" onClick={() => setSelectedUser({ name: r.userName, email: r.userEmail, mobile: r.userMobile, role: r.userRole })}>View Profile</button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* View Pet Modal */}
            {selectedPet && (
                <div className="admin-modal-overlay" onClick={() => setSelectedPet(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Pet Details</h3>
                            <span className="close-modal" onClick={() => setSelectedPet(null)}>×</span>
                        </div>
                        <div className="modal-body">
                            <img src={selectedPet.image} alt={selectedPet.dogName} className="modal-pet-img" />
                            <div className="modal-info-row"><strong>Name:</strong> {selectedPet.dogName}</div>
                            <div className="modal-info-row"><strong>Breed:</strong> {selectedPet.breed}</div>
                            <div className="modal-info-row"><strong>Age:</strong> {selectedPet.age}</div>
                            <div className="modal-info-row"><strong>Price:</strong> ₹{selectedPet.price}</div>
                            <div className="modal-info-row"><strong>Category:</strong> {selectedPet.category}</div>
                            <div className="modal-info-row"><strong>Stock:</strong> {selectedPet.stock}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Profile Modal */}
            {selectedUser && (
                <div className="admin-modal-overlay" onClick={() => setSelectedUser(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>User Profile</h3>
                            <span className="close-modal" onClick={() => setSelectedUser(null)}>×</span>
                        </div>
                        <div className="modal-body">
                            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                <div style={{ width: '80px', height: '80px', background: '#6a1b9a', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', margin: '0 auto' }}>
                                    {selectedUser.name.charAt(0).toUpperCase()}
                                </div>
                            </div>
                            <div className="modal-info-row"><strong>Username:</strong> {selectedUser.name}</div>
                            <div className="modal-info-row"><strong>Email:</strong> {selectedUser.email}</div>
                            <div className="modal-info-row"><strong>Mobile:</strong> {selectedUser.mobile}</div>
                            <div className="modal-info-row"><strong>Role:</strong> {selectedUser.role}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminViewReviews;