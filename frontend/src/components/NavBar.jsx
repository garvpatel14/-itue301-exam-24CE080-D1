import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarPlus, ClipboardList, LogOut, ShieldCheck, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const signOut = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      pathname === path
        ? 'bg-teal-50 text-teal-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0f2942]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#0f2942]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f2942] text-white shadow-sm">
            <Stethoscope className="h-5 w-5 text-teal-400" />
          </span>
          <span>
            Medi<span className="text-teal-600">Slot</span>
          </span>
        </Link>

        {token ? (
          <nav className="flex items-center gap-1 sm:gap-2">
            {role === 'patient' && (
              <>
                <Link className={linkClass('/book')} to="/book">
                  <CalendarPlus className="h-4 w-4" />
                  <span className="hidden sm:inline">Book Visit</span>
                </Link>
                <Link className={linkClass('/my-appointments')} to="/my-appointments">
                  <ClipboardList className="h-4 w-4" />
                  <span className="hidden sm:inline">My Appointments</span>
                </Link>
              </>
            )}
            {role === 'doctor' && (
              <Link className={linkClass('/doctor')} to="/doctor">
                <Stethoscope className="h-4 w-4" />
                <span className="hidden sm:inline">Doctor Panel</span>
              </Link>
            )}
            {role === 'admin' && (
              <Link className={linkClass('/admin')} to="/admin">
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
            <div className="ml-2 hidden md:flex items-center gap-2 border-l border-slate-200 pl-3 text-xs text-slate-500">
              <span className="font-semibold text-[#0f2942]">{user?.name}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 capitalize font-medium text-slate-600">
                {role}
              </span>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </nav>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-sm font-medium text-slate-600 hover:text-[#0f2942] transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173b5e]"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
