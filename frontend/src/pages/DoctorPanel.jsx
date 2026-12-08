import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Doctor Panel</h2>
        <p>
          Placeholder for appointment status updates (booked → checked-in → in-consultation →
          completed) and availability management.
        </p>
      </div>
    </div>
  );
}
