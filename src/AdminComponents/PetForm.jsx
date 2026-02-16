import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import API_URL from '../apiConfig';
import dogCover from '../assets/images/dogcover.jpg';
import './PetForm.css';

const PetForm = ({ editMode = false }) => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [formData, setFormData] = useState({
        dogName: '', breed: '', age: '', price: '', stock: '', category: '', image: ''
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    useEffect(() => {
        if (editMode && id) {
            const fetchPet = async () => {
                try {
                    const response = await axios.get(`${API_URL}/pets/${id}`);
                    setFormData(response.data);
                    if (response.data.image) {
                        setImagePreview(response.data.image);
                    }
                } catch (error) {
                    console.error("Error fetching pet details:", error);
                    toast.error("Failed to load pet details.");
                }
            };
            fetchPet();
        }
    }, [editMode, id]);

    const validate = () => {
        let tempErrors = {};
        if (!formData.dogName) tempErrors.dogName = "Dog Name is required";
        if (!formData.breed) tempErrors.breed = "Breed is required";
        if (!formData.age) tempErrors.age = "Age is required";
        if (!formData.price) tempErrors.price = "Price is required";
        if (!formData.stock) tempErrors.stock = "Stock Quantity is required";
        if (!formData.category) tempErrors.category = "Category is required";
        // Image validation only for new pets, not edit (unless changed)
        if (!editMode && !formData.image) tempErrors.image = "Cover Image is required";

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onload = () => {
                resolve(fileReader.result);
            };
            fileReader.onerror = (error) => {
                reject(error);
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validate()) {
            try {
                let imagePath = formData.image;

                // If it is a File object (user selected a new one), upload it first
                if (formData.image && typeof formData.image === 'object') {
                    const uploadData = new FormData();
                    uploadData.append('image', formData.image);

                    try {
                        const uploadRes = await axios.post(`${API_URL}/upload`, uploadData, {
                            headers: { 'Content-Type': 'multipart/form-data' }
                        });
                        imagePath = uploadRes.data.imagePath;
                    } catch (uploadError) {
                        console.error("Image upload failed, falling back to local path references:", uploadError);
                        // Fallback purely for dev if server isn't running perfectly
                        imagePath = `${API_URL}/data_images/${formData.image.name}`;
                    }
                }

                // Ensure image path is a full URL if it's local
                if (imagePath && !imagePath.startsWith('http') && !imagePath.startsWith('data:')) {
                    imagePath = `${API_URL}${imagePath}`;
                }

                const payload = {
                    ...formData,
                    stock: formData.stock,
                    image: imagePath
                };

                // Determine URL and Method based on editMode
                if (editMode && id) {
                    await axios.put(`${API_URL}/pets/${id}`, payload);
                    // toast.success("Pet Updated Successfully!"); // Removed for modal
                    setShowSuccessModal(true);
                } else {
                    await axios.post(`${API_URL}/pets`, payload);
                    setShowSuccessModal(true);
                }

            } catch (error) {
                console.error("Error adding pet:", error);
                toast.error("Failed to add pet. Please try again.");
            }
        }
    };

    const handleSuccessOk = () => {
        setShowSuccessModal(false);
        navigate('/admin-view-pets');
    };

    return (
        <div className="pet-form-container" style={{ backgroundImage: `url(${dogCover})` }}>
            <div className="form-overlay">
                <h2 className="form-title">{editMode ? 'Edit Pet' : 'Add New Pet'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Dog Name *</label>
                        <input
                            type="text"
                            value={formData.dogName}
                            onChange={(e) => {
                                setFormData({ ...formData, dogName: e.target.value });
                                if (errors.dogName) setErrors({ ...errors, dogName: null });
                            }}
                        />
                        {errors.dogName && <span className="error-msg">{errors.dogName}</span>}
                    </div>
                    <div className="input-group">
                        <label>Breed *</label>
                        <input
                            type="text"
                            value={formData.breed}
                            onChange={(e) => {
                                setFormData({ ...formData, breed: e.target.value });
                                if (errors.breed) setErrors({ ...errors, breed: null });
                            }}
                        />
                        {errors.breed && <span className="error-msg">{errors.breed}</span>}
                    </div>
                    <div className="input-group">
                        <label>Age *</label>
                        <input
                            type="number"
                            value={formData.age}
                            onChange={(e) => {
                                setFormData({ ...formData, age: e.target.value });
                                if (errors.age) setErrors({ ...errors, age: null });
                            }}
                        />
                        {errors.age && <span className="error-msg">{errors.age}</span>}
                    </div>
                    <div className="input-group">
                        <label>Price *</label>
                        <input
                            type="number"
                            value={formData.price}
                            onChange={(e) => {
                                setFormData({ ...formData, price: e.target.value });
                                if (errors.price) setErrors({ ...errors, price: null });
                            }}
                        />
                        {errors.price && <span className="error-msg">{errors.price}</span>}
                    </div>
                    <div className="input-group">
                        <label>Stock Quantity *</label>
                        <input
                            type="number"
                            value={formData.stock}
                            onChange={(e) => {
                                setFormData({ ...formData, stock: e.target.value });
                                if (errors.stock) setErrors({ ...errors, stock: null });
                            }}
                        />
                        {errors.stock && <span className="error-msg">{errors.stock}</span>}
                    </div>
                    <div className="input-group">
                        <label>Category *</label>
                        <select
                            value={formData.category}
                            onChange={(e) => {
                                setFormData({ ...formData, category: e.target.value });
                                if (errors.category) setErrors({ ...errors, category: null });
                            }}
                        >
                            <option value="">Select Category</option>
                            <option value="Puppy">Puppy</option>
                            <option value="Adult">Adult</option>
                        </select>
                        {errors.category && <span className="error-msg">{errors.category}</span>}
                    </div>
                    <div className="input-group">
                        <label>Cover Image *</label>
                        <input
                            type="file"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    setFormData({ ...formData, image: file });
                                    setImagePreview(URL.createObjectURL(file));
                                }
                                if (errors.image) setErrors({ ...errors, image: null });
                            }}
                        />
                        {errors.image && <span className="error-msg">{errors.image}</span>}
                        {imagePreview && (
                            <div className="image-preview-container">
                                <img src={imagePreview} alt="Preview" className="pet-image-preview" />
                            </div>
                        )}
                    </div>
                    <button type="submit" className="submit-btn">{editMode ? 'Update Pet' : 'Add Pet'}</button>
                </form>
            </div>

            {/* Custom Success Modal */}
            {showSuccessModal && (
                <div className="success-modal-overlay">
                    <div className="success-modal-card">
                        <p className="success-message">Pet Added Successfully!</p>
                        <button className="success-ok-btn" onClick={handleSuccessOk}>OK</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PetForm;