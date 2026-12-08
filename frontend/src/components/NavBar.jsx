import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{ marginBottom: 20 }}>
      {!token && <Link to="/">Login</Link>}
      {token && <Link to="/book">Book Parcel</Link>}
      {token && <Link to="/my-parcels">My Parcels</Link>}
      {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      {token && <button onClick={handleLogout}>Logout</button>}
    </nav>
  );
}
