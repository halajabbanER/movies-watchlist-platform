import React from 'react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <i className="bi bi-camera-reels-fill text-primary me-2"></i>
          <strong>CineTrack Platform</strong>
          <span className="footer-dot">•</span>
          <span>Movie & Series Watchlist Hub</span>
        </div>
        
        <div className="footer-credit">
          <span>Designed & Crafted with <i className="bi bi-heart-fill text-danger mx-1"></i> by</span>
          <span className="creator-badge">
            <i className="bi bi-code-slash me-1"></i>
            Eng. Hala Jabban
          </span>
          <span className="footer-dot">•</span>
          <span className="footer-year">© {currentYear}</span>
        </div>
      </div>
    </footer>
  );
}
