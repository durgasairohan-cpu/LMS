import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoImg from '../assets/logo_lms.png';
import './Navbar.css';

export default function Navbar({ theme, toggleTheme, currentUser, handleLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">

        {/* Left Side: Brand Logo and Name */}
        <Link to="/" className="navbar-logo-link" aria-label="KGP LMS Home">
          <img src={logoImg} alt="KGP LMS Logo" className="navbar-logo-img" />
          <span className="navbar-logo-text">KGP</span>
        </Link>


        {/* Right Side: Actions & Student/Instructor Links */}
        <div className="navbar-actions">
          
          {/* Desktop Student & Instructor Links (Only show when logged in and corresponding to their selected role) */}
          {currentUser && currentUser.role && (
            <nav className="navbar-roles-nav" aria-label="Role Navigation">
              {currentUser.role === 'student' && (
                <Link to="/student" className={`navbar-role-link ${location.pathname === '/student' ? 'active' : ''}`}>
                  Student Dashboard
                </Link>
              )}
              {currentUser.role === 'instructor' && (
                <Link to="/instructor" className={`navbar-role-link ${location.pathname === '/instructor' ? 'active' : ''}`}>
                  Instructor Panel
                </Link>
              )}
            </nav>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="navbar-theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            <div className={`theme-toggle-icon-wrapper ${theme}`}>
              {/* Sun Icon */}
              <svg
                className="sun-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
              {/* Moon Icon */}
              <svg
                className="moon-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </div>
          </button>

          {/* Conditional Signup/Login or Logout button */}
          {currentUser ? (
            <button onClick={handleLogout} className="navbar-signup-btn navbar-logout-btn">
              Logout ({currentUser.name})
            </button>
          ) : (
            <div className="navbar-auth-buttons-desktop" style={{ display: 'flex', gap: '8px' }}>
              <Link to="/login" className="navbar-signup-btn navbar-logout-btn" style={{ display: 'inline-flex' }}>
                Log In
              </Link>
              <Link to="/signup" className="navbar-signup-btn">
                Sign Up
              </Link>
            </div>
          )}

          {/* Hamburger Menu Icon */}
          <button
            onClick={toggleMenu}
            className={`navbar-burger ${isOpen ? 'is-active' : ''}`}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle menu"
          >
            <span className="burger-line"></span>
            <span className="burger-line"></span>
            <span className="burger-line"></span>
          </button>
        </div>

      </div>

      {/* Mobile Navigation Menu */}
      <div
        id="mobile-menu"
        className={`navbar-mobile-menu ${isOpen ? 'is-open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="navbar-mobile-content">
          <nav className="navbar-mobile-links" aria-label="Mobile Navigation">
            <Link to="/" className={`navbar-mobile-link ${location.pathname === '/' ? 'active' : ''}`}>
              Home
            </Link>
            <Link to="/courses" className={`navbar-mobile-link ${location.pathname === '/courses' ? 'active' : ''}`}>
              Courses
            </Link>
            
            {/* Conditional Mobile Dashboard Links */}
            {currentUser && currentUser.role === 'student' && (
              <Link to="/student" className={`navbar-mobile-link ${location.pathname === '/student' ? 'active' : ''}`}>
                Student Dashboard
              </Link>
            )}
            {currentUser && currentUser.role === 'instructor' && (
              <Link to="/instructor" className={`navbar-mobile-link ${location.pathname === '/instructor' ? 'active' : ''}`}>
                Instructor Panel
              </Link>
            )}
            
            <Link to="/about" className={`navbar-mobile-link ${location.pathname === '/about' ? 'active' : ''}`}>
              About
            </Link>
            <Link to="/contact" className={`navbar-mobile-link ${location.pathname === '/contact' ? 'active' : ''}`}>
              Contact Support
            </Link>
            
            {currentUser ? (
              <button onClick={handleLogout} className="navbar-mobile-signup-btn navbar-mobile-logout-btn">
                Logout ({currentUser.name})
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                <Link to="/login" className="navbar-mobile-signup-btn navbar-mobile-logout-btn" style={{ margin: 0, textAlign: 'center' }}>
                  Log In
                </Link>
                <Link to="/signup" className="navbar-mobile-signup-btn" style={{ margin: 0, textAlign: 'center' }}>
                  Create Account
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
