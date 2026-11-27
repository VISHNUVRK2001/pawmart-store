import React from 'react';
import './PortfolioButton.css';

const PortfolioButton = () => {
    return (
        <a
            href="https://www.vishnurk.online/#work"
            className="portfolio-floating-btn"
            title="Go back to portfolio"
            rel="noopener noreferrer"
        >
            <span className="portfolio-btn-arrow">←</span>
            <span className="portfolio-btn-text">Back to Portfolio</span>
        </a>
    );
};

export default PortfolioButton;
