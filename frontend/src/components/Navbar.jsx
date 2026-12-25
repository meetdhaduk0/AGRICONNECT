import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Close the popup with the Esc key
  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e) => e.key === 'Escape' && setConfirmOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmOpen]);

  const handleLogout = () => {
    setConfirmOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="navbar">
        <Link to="/" className="brand">
          <span aria-hidden="true">🌱</span> AgriConnect
        </Link>

        <nav>
          <NavLink to="/" end className="nav-link">Home</NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" className="nav-link">Dashboard</NavLink>
              <NavLink to="/profile" className="nav-link">Profile</NavLink>
              <span className="nav-user">{user.name}</span>
              {user.role !== 'admin' && (
              <span className={`role-badge role-${user.role}`}>{user.role}</span>
              )}
              <button className="btn btn-small" onClick={() => setConfirmOpen(true)}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link">Login</NavLink>
              <Link to="/register" className="btn btn-small">Get Started</Link>
            </>
          )}
        </nav>
      </header>

      {confirmOpen && (
        <div className="modal-overlay" onClick={() => setConfirmOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="logout-title">Log out?</h2>
            <p className="muted">Are you sure you want to log out of AgriConnect?</p>
            <div className="modal-actions">
              <button className="btn btn-ghost btn-small" onClick={() => setConfirmOpen(false)}>No, stay</button>
              <button className="btn btn-danger btn-small" onClick={handleLogout} autoFocus>Yes, log out</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}