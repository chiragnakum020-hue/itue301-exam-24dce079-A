import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Controlled form inputs
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [bookedNo, setBookedNo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    apiFetch('/doctors')
      .then((res) => !ignore && setDoctors(res.data))
      .catch(() => !ignore && setLoadError('Unable to load doctors. Please try again.'))
      .finally(() => !ignore && setLoadingDoctors(false));
    return () => { ignore = true; };
  }, []);

  // Derived during render - NOT stored in state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      setBookedNo(res.data.appointmentNo);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message); // e.g. "This time slot is already booked for the selected doctor"
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingDoctors) return <p className="status">Loading doctors…</p>;
  if (loadError) return <p className="msg msg-error">{loadError}</p>;

  return (
    <section className="panel narrow">
      <h1>Book an appointment</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select a doctor</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                {d.name} - {d.specialization} (₹{d.consultationFee}){!d.isAvailable ? ' - unavailable' : ''}
              </option>
            ))}
          </select>
        </label>
        <label>Date
          <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video (20% off)</option>
          </select>
        </label>

        <p className="fee">Payable fee: ₹{payableFee ?? '___'}</p>

        {error && <p className="msg msg-error">{error}</p>}
        {bookedNo && <p className="msg msg-ok">Appointment booked. Your appointment number is <strong>{bookedNo}</strong>.</p>}
        <button className="btn" disabled={submitting}>{submitting ? 'Booking…' : 'Book appointment'}</button>
      </form>
    </section>
  );
}
