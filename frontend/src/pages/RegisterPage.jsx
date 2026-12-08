import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { request } from '../api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      login(data.user, data.token);
      navigate('/book');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-shell">
      <div className="intro">
        <p className="eyebrow">NEW PATIENT</p>
        <h1>Care starts with your account.</h1>
        <p>Register once to book in-person or video visits and track every appointment.</p>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>Create account</h2>
        <p>Register as a MediSlot patient.</p>
        {error && <p className="error">{error}</p>}
        <label>
          Full name
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label>
          Phone (10 digits)
          <input
            type="tel"
            required
            pattern="\d{10}"
            title="Enter a 10-digit phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        <button disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        <small>
          Already have an account? <Link to="/">Sign in</Link>
        </small>
      </form>
    </section>
  );
}
