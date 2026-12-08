import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (active && res.ok) {
          const list = data.doctors || [];
          setDoctors(list);
          if (list.length > 0) setDoctorId(list[0]._id);
        }
      } catch {
        if (active) setError('Failed to load doctors');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render from selected doctor and visit type
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Booking failed');
        return;
      }

      setBookedNo(data.appointment.appointmentNo);
    } catch {
      setError('Network error while booking appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '520px' }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Book Appointment</h2>

        {loadingDoctors ? (
          <p>Loading doctors...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="doctor">Doctor</label>
            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>

            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            <label htmlFor="timeSlot">Time Slot</label>
            <select
              id="timeSlot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>

            <label htmlFor="visitType">Visit Type</label>
            <select
              id="visitType"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
            >
              <option value="in-person">in-person</option>
              <option value="video">video (20% off)</option>
            </select>

            <p style={{ fontWeight: 700, fontSize: '16px', margin: '8px 0 14px' }}>
              Payable fee: ₹{payableFee}
            </p>

            {error && <p className="error">{error}</p>}
            {bookedNo && (
              <p className="success">
                Appointment booked! Appointment No: <strong>{bookedNo}</strong>
              </p>
            )}

            <button type="submit" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
