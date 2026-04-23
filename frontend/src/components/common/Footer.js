import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="footer-logo-icon">🌿</span>
              <span className="footer-logo-name">SFD</span>
            </div>
            <p className="footer-desc">
              Connecting volunteers across Gujarat to create meaningful community impact.
              Together we build a better tomorrow.
            </p>
            <div className="footer-socials">
              <a href="#!" className="social-btn" aria-label="Instagram">📸</a>
              <a href="#!" className="social-btn" aria-label="Facebook">👥</a>
              <a href="#!" className="social-btn" aria-label="WhatsApp">💬</a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="/#about">About Us</a></li>
              <li><a href="/#events">Events</a></li>
              <li><a href="/#gallery">Gallery</a></li>
              <li><Link to="/login">Volunteer Login</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Our Reach</h4>
            <ul className="footer-links">
              <li>33 Districts of Gujarat</li>
              <li>250+ Active Volunteers</li>
              <li>500+ Events Completed</li>
              <li>10,000+ Lives Impacted</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Contact</h4>
            <ul className="footer-links">
              <li>📍 Ahmedabad, Gujarat</li>
              <li>📧 contact@sfd.org</li>
              <li>📞 +91 98765 43210</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} SFD - Students for Development. Built with ❤️ for India.</p>
          <p className="footer-sub">Empowering communities, one event at a time.</p>
        </div>
      </div>
    </footer>
  );
}
