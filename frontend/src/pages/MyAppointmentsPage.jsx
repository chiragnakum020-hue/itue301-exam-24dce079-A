import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await apiFetch('/appointments/my', { token });
        if (!ignore) setAppointments(res.data);
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/');
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, [token, logout, navigate]);

  // Card gives us appointmentNo; the API needs the Mongo _id
  async function handleCancel(appointmentNo) {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;
    setCancelError('');
    try {
      const res = await apiFetch(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      // Update just this appointment from the response - no full re-fetch
      setAppointments((prev) => prev.map((a) => (a._id === res.data._id ? res.data : a)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
      } else {
        setCancelError(err.message);
      }
    }
  }

  // Client-side filters on the already-fetched array
  const visible = appointments.filter(
    (a) => (statusFilter === 'All' || a.status === statusFilter) && (typeFilter === 'All' || a.visitType === typeFilter)
  );

  if (loading) return <p className="status">Loading your appointments…</p>;
  if (error) return <p className="msg msg-error">{error}</p>;

  return (
    <section className="panel">
      <h1>My appointments</h1>
      <div className="filters">
        <label>Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {['All', 'in-person', 'video'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      {cancelError && <p className="msg msg-error">{cancelError}</p>}
      {visible.length === 0 ? (
        <p className="status">{appointments.length === 0 ? 'No appointments yet. Book one from the Book appointment page.' : 'No appointments match these filters.'}</p>
      ) : (
        <div className="grid">
          {visible.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name ?? 'Unknown doctor'}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
