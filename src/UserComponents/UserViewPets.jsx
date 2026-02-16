import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import axios from 'axios';
import API_URL from '../apiConfig';
import { toast } from 'react-toastify';
import './UserViewPets.css';

const PetCard = ({ pet, cart, addToCart, openReviews, index, startAnimation }) => {
    const navigate = useNavigate();
    const [qty, setQty] = useState("Select");

    // Calculate stock available considering what's already in the cart
    const cartItem = cart.find(item => item.id === pet.id);
    const inCartQty = cartItem ? cartItem.quantity : 0;
    const stock = parseInt(pet.stock || pet.stockQuantity || 0);
    const availableStock = stock - inCartQty;

    // Reset qty to 'Select' if available stock changes
    useEffect(() => {
        setQty("Select");
    }, [availableStock]);

    const handleAddToCart = () => {
        if (qty === "Select") {
            toast.error("Please select a quantity");
            return;
        }
        if (availableStock > 0) {
            addToCart(pet, parseInt(qty));
            toast.success(`${pet.dogName} added to cart!`, {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                style: { backgroundColor: '#38a169', color: 'white' }, // Custom Green
                progressStyle: { backgroundColor: 'white' }
            });
        }
    };

    // Generate options based on available stock
    const maxSelection = availableStock;
    const options = [];
    if (maxSelection > 0) {
        for (let i = 1; i <= maxSelection; i++) {
            options.push(i);
        }
    }

    return (
        <div
            className={`user-pet-card ${startAnimation ? 'fade-in' : ''}`}
            style={{ animationDelay: `${index * 0.1}s` }}
        >
            <img src={pet.image || pet.coverImage} alt={pet.dogName} />
            <div className="pet-details">
                <h3>{pet.dogName}</h3>
                <p className="price">₹{pet.price}</p>
                <p>Breed: {pet.breed}</p>
                <p>Category: {pet.category}</p>

                {/* Stock Logic */}
                {availableStock >= 10 ? (
                    <p className="stock-ok">In Stock: {availableStock}</p>
                ) : (
                    <p className="stock-low">Limited Stock: {availableStock}</p>
                )}

                {maxSelection > 0 ? (
                    <>
                        <div className="qty-select">
                            <span>Qty:</span>
                            <select value={qty} onChange={(e) => setQty(e.target.value)}>
                                <option value="Select">Select</option>
                                {options.map(num => (
                                    <option key={num} value={num}>{num}</option>
                                ))}
                            </select>
                        </div>
                        <button className="btn-add-cart" onClick={handleAddToCart}>Add to Cart</button>
                    </>
                ) : (
                    <div style={{ margin: '15px 0' }}>
                        <button className="btn-add-cart" disabled style={{ backgroundColor: '#cbd5e0', cursor: 'not-allowed' }}>
                            Out of Stock
                        </button>
                    </div>
                )}

                <div className="pet-footer-btns">
                    <button className="btn-secondary" onClick={openReviews}>View Reviews</button>
                    <button className="btn-secondary" onClick={() => navigate(`/user/review/${pet.id}`)}>Write Review</button>
                </div>
            </div>
        </div>
    );
};



const UserViewPets = () => {
    const { cart, addToCart } = useCart();
    const navigate = useNavigate();
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [currentPet, setCurrentPet] = useState("");
    const [pets, setPets] = useState([]);
    const [startAnimation, setStartAnimation] = useState(false);


    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 4;

    useEffect(() => {
        const fetchPets = async () => {
            try {
                const response = await axios.get(`${API_URL}/pets`);
                setPets(response.data);
                // Trigger animation after load
                setTimeout(() => setStartAnimation(true), 100);
            } catch (error) {
                console.error("Error fetching pets:", error);
            }
        };
        fetchPets();
    }, []);

    const [petReviews, setPetReviews] = useState([]);

    const openReviews = async (petId, petName) => {
        setCurrentPet(petName);
        setShowReviewModal(true);
        try {
            const response = await axios.get(`${API_URL}/reviews?petId=${petId}`);
            setPetReviews(response.data);
        } catch (error) {
            console.error("Error fetching reviews:", error);
            setPetReviews([]);
        }
    };

    const [searchTerm, setSearchTerm] = useState("");

    // Filter pets based on search
    const filteredPets = pets.filter(pet =>
        pet.dogName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pet.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pet.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Redistribution of items for pagination based on FILTERED pets
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredPets.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredPets.length / itemsPerPage);

    // Reset page on search
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handleNext = () => {
        if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
    };

    const handlePrev = () => {
        if (currentPage > 1) setCurrentPage(prev => prev - 1);
    };

    // ... existing handlers ...

    return (
        <div className="user-pets-page">
            <div className="pets-header-container">
                <h1 className="page-heading">🐶 Pets</h1>
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search pets..."
                        className="user-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="user-pets-grid">
                {currentItems.map((pet, index) => (
                    <PetCard
                        key={pet.id}
                        pet={pet}
                        cart={cart} // Pass cart to check availability
                        addToCart={addToCart}
                        openReviews={() => openReviews(pet.id, pet.dogName)}
                        index={index}
                        startAnimation={startAnimation}
                    />
                ))}
            </div>

            {/* Pagination Controls */}
            {pets.length > itemsPerPage && (
                <div className="pagination-controls">
                    <button className="btn-pagination" onClick={handlePrev} disabled={currentPage === 1}>Previous</button>
                    <span className="page-info">Page {currentPage} of {totalPages}</span>
                    <button className="btn-pagination" onClick={handleNext} disabled={currentPage === totalPages}>Next</button>
                </div>
            )}

            {/* REVIEW FLOATER MODAL */}
            {showReviewModal && (
                <div className="review-floater-overlay">
                    <div className="review-floater-modal">
                        <div className="floater-header">
                            <h3>Reviews for {currentPet}</h3>
                            <span className="close-floater" onClick={() => setShowReviewModal(false)}>❌</span>
                        </div>
                        <div className="floater-body">
                            {petReviews.length === 0 ? (
                                <p className="no-reviews-msg">No reviews yet. Be the first to write one!</p>
                            ) : (
                                petReviews.map((review) => (
                                    <div key={review.id} className="review-entry">
                                        <span className="reviewer-badge">{review.userName || review.user?.username || 'User'}</span>
                                        <p className="stars">
                                            {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                            <span style={{ fontSize: '12px', color: '#718096', marginLeft: '5px' }}>{review.rating}/5</span>
                                        </p>
                                        <p className="review-content">
                                            {review.reviewText || review.text || review.comment || "No review text provided."}
                                        </p>
                                        <p className="review-date">{review.date}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserViewPets;