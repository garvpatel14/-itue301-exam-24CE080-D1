import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Stethoscope } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      login(data.user, data.token);
      if (data.user.role === 'doctor') navigate('/doctor');
      else if (data.user.role === 'admin') navigate('/admin');
      else navigate('/book');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-2 bg-slate-50">
      <div className="flex flex-col justify-center bg-gradient-to-br from-[#0f2942] via-[#133654] to-teal-800 px-8 py-14 text-white sm:px-14 lg:px-20">
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-teal-300 backdrop-blur">
          <Stethoscope className="h-3.5 w-3.5" />
          MEDISLOT HEALTHCARE PLATFORM
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-5xl leading-tight">
          Appointments that fit your life.
        </h1>
        <p className="mt-4 max-w-md text-base text-slate-200 leading-relaxed">
          Book in-person or video consultations with verified specialists, get instant slot
          confirmation, and track every visit in real time.
        </p>
        <div className="mt-8 flex items-center gap-3 text-sm text-teal-200">
          <ShieldCheck className="h-5 w-5 text-teal-400" />
          <span>Role-based access for Patients, Doctors &amp; Clinic Admins</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <form
          onSubmit={submit}
          autoComplete="off"
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg"
        >
          <h2 className="text-2xl font-bold text-[#0f2942]">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to manage your MediSlot care.</p>

          <div className="mt-5">
            <ErrorMessage message={error} />
          </div>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Email
              </span>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="off"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password
              </span>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2942] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173b5e] disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to MediSlot?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:underline">
              Create a patient account
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
