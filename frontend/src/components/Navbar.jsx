import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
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
            <button className="btn btn-small" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">Login</NavLink>
            <Link to="/register" className="btn btn-small">Get Started</Link>
          </>
        )}
      </nav>
    </header>
  );
}