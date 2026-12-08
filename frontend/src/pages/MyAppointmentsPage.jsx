import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const nav = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    request('/appointments/my', { headers: { Authorization: `Bearer ${token}` } })
      .then((d) => setAppointments(d.appointments))
      .catch((e) => {
        if (e.status === 401) {
          logout();
          nav('/');
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => setLoading(false));
  }, [token, logout, nav]);

  const cancel = async (no) => {
    const current = appointments.find((a) => a.appointmentNo === no);
    if (!current) return;
    try {
      const data = await request(`/appointments/${current._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments((old) =>
        old.map((a) => (a._id === current._id ? { ...a, status: data.appointment.status } : a))
      );
    } catch (e) {
      setError(e.message);
    }
  };

  const visible = useMemo(
    () =>
      appointments.filter(
        (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
      ),
    [appointments, status, type]
  );

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Your Care</p>
        <h1 className="mt-1 text-3xl font-bold text-[#0f2942]">My appointments</h1>
      </div>

      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 pb-2">
          <Filter className="h-4 w-4 text-teal-600" />
          Filters
        </div>
        <label className="flex-1 min-w-[180px]">
          <span className="block text-xs font-semibold text-slate-600">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600"
          >
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map(
              (x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              )
            )}
          </select>
        </label>
        <label className="flex-1 min-w-[180px]">
          <span className="block text-xs font-semibold text-slate-600">Visit type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600"
          >
            {['All', 'in-person', 'video'].map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading appointments…" />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : visible.length ? (
        <div className="grid gap-4">
          {visible.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name || 'Doctor'}
              specialization={a.doctorId?.specialization}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={cancel}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No appointments match these filters."
          description="Try changing the status or visit type filter, or book a new appointment."
        />
      )}
    </section>
  );
}
