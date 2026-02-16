import React from 'react';
import './HomePage.css';
import cover from '../assets/images/pawmartcover.png';

const HomePage = () => {
    return (
        <div className="home-container">
            {/* Hero Banner Section */}
            <div className="hero-banner" style={{ backgroundImage: `url(${cover})` }}>
                <div className="hero-content">
                    <h1>PawMart</h1>
                </div>
            </div>

            {/* Welcome Description Section */}
            <div className="welcome-text">
                <p>
                    Welcome to <strong>PawMart</strong>, your one-stop destination for premium pet products and accessories.
                    Explore a wide range of pet food, toys, grooming supplies, and more. Whether you're a pet parent or a
                    pet enthusiast, find everything you need for your furry companions. Start shopping today and make your pet's life happier!
                </p>
            </div>

            {/* Contact Us Section with exact card styling */}
            <div className="contact-section">
                <div className="contact-card">
                    <h2>Contact Us</h2>
                    <p><strong>Phone:</strong> +91 98765 43210</p>
                    <p><strong>Email:</strong> support@pawmart.com</p>
                    <p><strong>Address:</strong> 123 Paw Street, Pet City, IN</p>
                </div>
            </div>
        </div>
    );
};

export default HomePage;