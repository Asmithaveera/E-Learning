import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">🎓 E-Learn Portal</Link>
      <div className="navbar-links">
        {user ? (
          <>
            <span style={{ color: 'var(--muted)', fontSize: '0.875rem', marginRight: 4 }}>
              {user.name}
            </span>
            <span className={`badge ${user.role}`} style={{ marginRight: 8 }}>{user.role}</span>
            <Link to="/profile" className="btn secondary sm">Profile</Link>
            <button className="btn danger sm" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn secondary sm">Login</Link>
            <Link to="/signup" className="btn sm">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
