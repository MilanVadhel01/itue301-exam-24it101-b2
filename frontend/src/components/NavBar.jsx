import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 20px',
        background: '#1c3d5e',
        color: '#fff',
      }}
    >
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <strong style={{ fontSize: '18px' }}>MediSlot</strong>
        {!token && (
          <Link to="/" style={{ color: '#fff', textDecoration: 'none' }}>
            Login
          </Link>
        )}
        {token && (
          <>
            <Link to="/book" style={{ color: '#fff', textDecoration: 'none' }}>
              Book Appointment
            </Link>
            <Link to="/my-appointments" style={{ color: '#fff', textDecoration: 'none' }}>
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" style={{ color: '#fff', textDecoration: 'none' }}>
                Doctor Panel
              </Link>
            )}
          </>
        )}
      </div>

      {token && (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
          <span>
            {user?.name} ({role})
          </span>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
