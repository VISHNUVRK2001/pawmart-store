import React, { useState, useEffect } from 'react'; // Force rebuild
import axios from 'axios';
import { toast } from 'react-toastify';
import API_URL from '../apiConfig';
import './UserMyReview.css';

const UserMyReview = () => {
    const [myThoughts, setMyThoughts] = useState([]);
    const [selectedPet, setSelectedPet] = useState(null); // For modal
    const [reviewToDelete, setReviewToDelete] = useState(null); // For delete modal

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        const userId = localStorage.getItem('userId') || '2';
        try {
            const response = await axios.get(`${API_URL}/reviews?userId=${userId}&_expand=pet`);
            console.log('Fetched Reviews:', response.data); // DEBUG LOG
            // Sort by date desc (optional but good)
            setMyThoughts(response.data);
        } catch (error) {
            console.error("Error fetching reviews:", error);
        }
    };

    const handleDeleteClick = (review) => {
        setReviewToDelete(review);
    };

    const confirmDelete = async () => {
        if (!reviewToDelete) return;
        try {
            // Support both _id (mongo) and id (json-server legacy)
            const reviewId = reviewToDelete.id;
            await axios.delete(`${API_URL}/reviews/${reviewId}`);
            toast.success("Review deleted.");
            fetchReviews(); // Refresh list
            setReviewToDelete(null);
        } catch (error) {
            console.error("Error deleting review:", error);
            toast.error("Failed to delete review.");
        }
    };

    const handleViewPet = (pet) => {
        if (pet) {
            setSelectedPet(pet);
        } else {
            toast.error("Pet details not available.");
        }
    };

    const renderStars = (count) => {
        return "★".repeat(count) + "☆".repeat(5 - count);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    return (
        <div className="my-reviews-container">
            <h2 className="page-heading">My Thoughts</h2>
            <div className="reviews-list">
                {myThoughts.length === 0 ? (
                    <p>No reviews yet. Go to Pets and share your thoughts!</p>
                ) : (
                    myThoughts.map(review => {
                        const pet = review.dog || review.pet || {};
                        // Ensure we have a name, fallback to 'Unknown' if object is present but empty name, or if dog is null
                        const petName = pet.dogName || (review.petName) || "Unknown Pet";

                        return (
                            <div key={review.id} className="thought-card">
                                <h3 className="pet-name-title">{petName}</h3>
                                <p className="rating-row">Rating: <span className="stars">{renderStars(review.rating)}</span></p>
                                <p className="date-row">Date: {formatDate(review.date)}</p>
                                <p className="review-content">
                                    {review.reviewText || review.text || review.comment || "No text"}
                                </p>

                                <div className="action-buttons">
                                    <button className="view-pet-btn" onClick={() => handleViewPet(pet)}>View Pet</button>
                                    <button className="delete-review-btn" onClick={() => handleDeleteClick(review)}>Delete Review</button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* View Pet Modal */}
            {selectedPet && (
                <div className="modal-overlay" onClick={() => setSelectedPet(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Pet Details</h3>
                            <span className="close-modal" onClick={() => setSelectedPet(null)}>×</span>
                        </div>
                        <div className="modal-body">
                            <img
                                src={selectedPet.image || "https://via.placeholder.com/300"}
                                alt={selectedPet.dogName}
                                className="modal-pet-img"
                            />
                            <div className="modal-pet-info">
                                <p><strong>Name:</strong> {selectedPet.dogName}</p>
                                <p><strong>Price:</strong> ₹{selectedPet.price}</p>
                                <p><strong>Breed:</strong> {selectedPet.breed}</p>
                                <p><strong>Category:</strong> {selectedPet.category}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {reviewToDelete && (
                <div className="modal-overlay">
                    <div className="delete-modal-content">
                        <h3>Are you sure you want to delete this review?</h3>
                        <div className="delete-actions">
                            <button className="btn-confirm-delete" onClick={confirmDelete}>Yes, Delete</button>
                            <button className="btn-cancel-delete" onClick={() => setReviewToDelete(null)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserMyReview;