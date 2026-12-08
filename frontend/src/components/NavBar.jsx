import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="nav">
      <Link to="/" className="brand">MediSlot</Link>
      <nav>
        {token && role !== 'doctor' && (
          <>
            <Link to="/book">Book appointment</Link>
            <Link to="/my-appointments">My appointments</Link>
          </>
        )}
        {token && role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
        {!token && <Link to="/">Log in</Link>}
      </nav>
      {token && (
        <div className="nav-user">
          <span>{user?.name} ({role})</span>
          <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}
