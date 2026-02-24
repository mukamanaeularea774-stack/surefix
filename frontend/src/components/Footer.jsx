// Footer Component
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>&copy; 2026 SureFix. All rights reserved.</p>
        <ul className="footer-links">
          <li><Link to="/">Privacy Policy</Link></li>
          <li><Link to="/">Terms of Service</Link></li>
          <li><Link to="/find-centres">Contact Us</Link></li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
