import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await apiFetch('/auth/register', { method: 'POST', body: form });
        setInfo('Account created. You can log in now.');
        setMode('login');
      } else {
        const res = await apiFetch('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
        login(res.token, res.user); // the <Navigate> above takes over after state updates
      }
    } catch (err) {
      setError(err.errors?.length ? err.errors.join('. ') : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel narrow">
      <h1>{mode === 'login' ? 'Log in to MediSlot' : 'Create a patient account'}</h1>
      <form onSubmit={handleSubmit} className="form">
        {mode === 'register' && (
          <>
            <label>Full name<input name="name" value={form.name} onChange={handleChange} required /></label>
            <label>Phone (10 digits)<input name="phone" value={form.phone} onChange={handleChange} inputMode="numeric" /></label>
          </>
        )}
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={handleChange} minLength={6} required /></label>
        {error && <p className="msg msg-error">{error}</p>}
        {info && <p className="msg msg-ok">{info}</p>}
        <button className="btn" disabled={submitting}>
          {submitting ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
      </form>
      <p className="switch">
        {mode === 'login' ? 'New patient?' : 'Already registered?'}{' '}
        <button className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? 'Create an account' : 'Log in'}
        </button>
      </p>
    </section>
  );
}
