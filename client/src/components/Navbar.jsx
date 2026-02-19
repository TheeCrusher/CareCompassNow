import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          CareCompassNow
        </Link>

        <ul className="navbar-links">
          <li><Link to="/listings">Browse</Link></li>

          {user ? (
            <>
              <li><Link to="/listings/new">+ Post</Link></li>
              <li><Link to="/profile">Profile</Link></li>
              <li>
                <button className="btn btn-ghost" onClick={handleLogout}>
                  Log Out
                </button>
              </li>
            </>
          ) : (
            <>
              <li><Link to="/login">Log In</Link></li>
              <li>
                <Link to="/register" className="btn btn-primary">
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
