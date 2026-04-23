import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled || !isHome ? 'scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="nav-logo">
          <img src="/logo.png" alt="SFD Logo" className="logo-icon" onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'block'; }} />
          <div className="logo-icon" style={{ display: 'none' }}>🌿</div>
          <div className="logo-text">
            <span className="logo-name">SFD</span>
            <span className="logo-tagline">Students for Development</span>
          </div>
        </Link>

        <div className="nav-links">
          <a href="/#about" className="nav-link">About</a>
          <a href="/#events" className="nav-link">Events</a>
          <a href="/#gallery" className="nav-link">Gallery</a>
          {user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="nav-link">
                Dashboard
              </Link>
              <div className="nav-user">
                <div className="user-avatar">{user.name[0].toUpperCase()}</div>
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <p className="dropdown-name">{user.name}</p>
                    <p className="dropdown-id">{user.volunteerId}</p>
                  </div>
                  <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="dropdown-item">
                    📊 Dashboard
                  </Link>
                  <button onClick={logout} className="dropdown-item dropdown-logout">
                    🚪 Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <a href="/#about" onClick={() => setMenuOpen(false)} className="mobile-link">About</a>
          <a href="/#events" onClick={() => setMenuOpen(false)} className="mobile-link">Events</a>
          <a href="/#gallery" onClick={() => setMenuOpen(false)} className="mobile-link">Gallery</a>
          {user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="mobile-link" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <button onClick={() => { logout(); setMenuOpen(false); }} className="mobile-link mobile-logout">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="mobile-link mobile-cta" onClick={() => setMenuOpen(false)}>Login</Link>
          )}
        </div>
      )}
    </nav>
  );
}
