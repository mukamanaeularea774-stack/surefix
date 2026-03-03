// Footer Component
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';

const Footer = () => {
  const navigate = useNavigate();
  
  const handleLinkClick = (e, path) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer style={{ 
      backgroundColor: '#2c3e50', 
      color: '#fff',
      padding: '40px 20px 20px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '30px'
      }}>
        {/* Company Info */}
        <div>
          <h3 style={{ 
            fontFamily: 'Fraunces, serif', 
            fontWeight: 900, 
            fontStyle: 'italic', 
            fontSize: '1.5rem',
            marginBottom: '12px',
            color: '#fff'
          }}>
            SureFix
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', lineHeight: '1.6' }}>
            Professional device repair services in Kigali, Rwanda. 
            Fast, reliable, and certified technicians.
          </p>
          <div style={{ marginTop: '15px', display: 'flex', gap: '12px' }}>
            <a href="#" style={{ color: '#fff', fontSize: '1.2rem' }}><i className="fab fa-facebook"></i></a>
            <a href="#" style={{ color: '#fff', fontSize: '1.2rem' }}><i className="fab fa-twitter"></i></a>
            <a href="#" style={{ color: '#fff', fontSize: '1.2rem' }}><i className="fab fa-instagram"></i></a>
            <a href="#" style={{ color: '#fff', fontSize: '1.2rem' }}><i className="fab fa-linkedin"></i></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '15px' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '0.9rem' }}>
                Home
              </Link>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <Link to="/find-centres" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '0.9rem' }}>
                Find Repair Centers
              </Link>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <a href="/services" onClick={(e) => handleLinkClick(e, '/')} style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '0.9rem', cursor: 'pointer' }}>
                Our Services
              </a>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <a href="/about" onClick={(e) => handleLinkClick(e, '/')} style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '0.9rem', cursor: 'pointer' }}>
                About Us
              </a>
            </li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '15px' }}>Services</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li style={{ marginBottom: '10px' }}>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Smartphone Repair</span>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Tablet Repair</span>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Laptop Repair</span>
            </li>
            <li style={{ marginBottom: '10px' }}>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Data Recovery</span>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '15px' }}>Contact Us</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fas fa-map-marker-alt" style={{ color: '#3498db' }}></i>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Kigali, Rwanda</span>
            </li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fas fa-phone" style={{ color: '#3498db' }}></i>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>+250 7X XXX XXXX</span>
            </li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fas fa-envelope" style={{ color: '#3498db' }}></i>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>support@surefix.rw</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{
        maxWidth: '1200px',
        margin: '30px auto 0',
        paddingTop: '20px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '15px'
      }}>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
          &copy; 2026 SureFix. All rights reserved.
        </p>
        <ul className="footer-links" style={{ 
          display: 'flex', 
          gap: '20px', 
          listStyle: 'none', 
          padding: 0, 
          margin: 0 
        }}>
          <li>
            <a href="/privacy" onClick={(e) => handleLinkClick(e, '/')} style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.85rem', cursor: 'pointer' }}>
              Privacy Policy
            </a>
          </li>
          <li>
            <a href="/terms" onClick={(e) => handleLinkClick(e, '/')} style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.85rem', cursor: 'pointer' }}>
              Terms of Service
            </a>
          </li>
          <li>
            <a href="/contact" onClick={(e) => handleLinkClick(e, '/')} style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.85rem', cursor: 'pointer' }}>
              Contact Us
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
