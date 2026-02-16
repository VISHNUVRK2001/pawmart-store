import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../apiConfig';
import './AdminViewPets.css';

const AdminViewPets = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [pets, setPets] = useState([]);
    const [selectedPetId, setSelectedPetId] = useState(null);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 4;

    useEffect(() => {
        fetchPets();
    }, []);

    const fetchPets = async () => {
        try {
            const response = await axios.get(`${API_URL}/pets`);
            setPets(response.data);
        } catch (error) {
            console.error("Error fetching pets:", error);
        }
    };

    const handleDeleteClick = (id) => {
        setSelectedPetId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (selectedPetId) {
            try {
                await axios.delete(`${API_URL}/pets/${selectedPetId}`);
                setPets(pets.filter(pet => pet.id !== selectedPetId));
                setShowDeleteModal(false);
                setSelectedPetId(null);
            } catch (error) {
                console.error("Error deleting pet:", error);
            }
        }
    };

    const handleEditClick = (id) => {
        navigate(`/edit-pet/${id}`);
    };

    // Filter pets based on search and category
    const filteredPets = pets.filter(pet => {
        const matchesSearch = pet.dogName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pet.breed?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter ? pet.category === categoryFilter : true;
        return matchesSearch && matchesCategory;
    });

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentPets = filteredPets.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredPets.length / itemsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    const handlePrevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    return (
        <div className="admin-view-container">
            <h2 className="page-title">🐶 Manage Pets</h2>
            <div className="divider"></div>

            <div className="filter-bar">
                <input
                    type="text"
                    placeholder="Search dogs..."
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
                <select
                    className="category-select"
                    value={categoryFilter}
                    onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                >
                    <option value="">All Categories</option>
                    <option value="Puppy">Puppy</option>
                    <option value="Adult">Adult</option>
                </select>
            </div>

            <div className="pets-grid">
                {currentPets.map(pet => (
                    <div key={pet.id} className="pet-card">
                        <img src={pet.image} alt={pet.dogName} className="pet-card-image" />
                        <div className="pet-info">
                            <h3 className="pet-name">{pet.dogName}</h3>
                            <p><strong>Breed:</strong> {pet.breed}</p>
                            <p><strong>Age:</strong> {pet.age}</p>
                            <p><strong>Price:</strong> ₹{pet.price}</p>
                            <p><strong>Stock:</strong> {pet.stock}</p>
                            <p><strong>Category:</strong> {pet.category}</p>
                        </div>
                        <div className="card-actions">
                            <button className="edit-btn" onClick={() => handleEditClick(pet.id)}>Edit</button>
                            <button className="delete-btn" onClick={() => handleDeleteClick(pet.id)}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 0 && (
                <div className="pagination">
                    <button
                        className="pag-btn"
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                    >
                        ⬅️ Previous
                    </button>
                    <span className="page-info">Page {currentPage} of {totalPages}</span>
                    <button
                        className="pag-btn"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                    >
                        Next ➡️
                    </button>
                </div>
            )}

            {/* DELETE MODAL */}
            {showDeleteModal && (
                <div className="admin-modal-overlay">
                    <div className="delete-modal-card">
                        <p>Are you sure you want to delete this pet?</p>
                        <div className="modal-btns">
                            <button className="confirm-delete" onClick={confirmDelete}>Yes, Delete</button>
                            <button className="cancel-delete" onClick={() => setShowDeleteModal(false)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminViewPets;