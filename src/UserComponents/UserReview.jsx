import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import API_URL from '../apiConfig';
import './UserReview.css';

const UserReview = () => {
    const { petId } = useParams();
    const navigate = useNavigate();
    const [reviewText, setReviewText] = useState("");
    const [rating, setRating] = useState(0);
    const [pet, setPet] = useState(null);

    const emojis = ["😡", "😞", "😐", "😊", "😍"];

    useEffect(() => {
        const fetchPet = async () => {
            try {
                const response = await axios.get(`${API_URL}/pets/${petId}`);
                setPet(response.data);
            } catch (error) {
                console.error("Error fetching pet:", error);
                toast.error("Could not load pet details.");
            }
        };
        if (petId) fetchPet();
    }, [petId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const userId = localStorage.getItem('userId') || '2'; // Fallback to demo user ID
        const userName = localStorage.getItem('userName') || 'demouser';

        if (!reviewText || rating === 0) {
            toast.error("Please provide both a rating and a review.");
            return;
        }

        const newReview = {
            petId: petId,
            userId: userId,
            userName: userName,
            petName: pet ? pet.dogName : "Unknown Pet",
            rating: rating,
            text: reviewText,
            date: new Date().toLocaleDateString('en-GB') // DD/MM/YYYY format
        };

        try {
            await axios.post(`${API_URL}/reviews`, newReview);
            toast.success("Review Submitted Successfully!");
            navigate('/user/reviews'); // Go to My Thoughts page
        } catch (error) {
            console.error("Error submitting review:", error);
            toast.error("Failed to submit review.");
        }
    };

    // if (!pet) return <div className="loading">Loading...</div>;

    return (
        <div className="review-page-container">
            <div className="review-card">
                <h2 className="review-title">🐾 Share Your Thoughts on {pet ? pet.dogName : "Pet"}</h2>
                <form onSubmit={handleSubmit}>
                    <textarea
                        className="review-textarea"
                        placeholder="Write your review here..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                    ></textarea>

                    <div className="emoji-rating-container">
                        {emojis.map((emoji, index) => (
                            <span
                                key={index}
                                className={`rating-emoji ${rating === index + 1 ? 'active' : ''}`}
                                onClick={() => setRating(index + 1)}
                            >
                                {emoji}
                            </span>
                        ))}
                    </div>

                    <button type="submit" className="submit-review-btn">Submit Review</button>
                </form>
            </div>
        </div>
    );
};

export default UserReview;