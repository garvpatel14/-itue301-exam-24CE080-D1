import { Link, useLocation } from 'react-router-dom';
import { CalendarPlus, ClipboardList, ShieldCheck, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { token, role } = useAuth();
  const { pathname } = useLocation();

  if (!token) return null;

  const items = [
    { to: '/book', label: 'Book Appointment', icon: CalendarPlus, show: role === 'patient' },
    { to: '/my-appointments', label: 'My Appointments', icon: ClipboardList, show: role === 'patient' },
    { to: '/doctor', label: 'Doctor Panel', icon: Stethoscope, show: role === 'doctor' },
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck, show: role === 'admin' },
  ].filter((i) => i.show);

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4">
      <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>
      <nav className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? 'bg-[#0f2942] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0f2942]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-teal-400' : 'text-slate-400'}`} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
