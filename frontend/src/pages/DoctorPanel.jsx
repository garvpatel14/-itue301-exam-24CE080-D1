import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Stethoscope, Users, Video } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../context/AuthContext';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';

const nextStatusMap = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      request('/doctors'),
      request('/appointments', { headers: { Authorization: `Bearer ${token}` } }),
    ])
      .then(([docData, apptData]) => {
        setDoctors(docData.doctors);
        setAppointments(apptData.appointments);
      })
      .catch((err) => setError(err.message || 'Unable to load doctor panel data.'))
      .finally(() => setLoading(false));
  }, [token]);

  const toggleAvailability = async (id) => {
    setError('');
    try {
      const data = await request(`/doctors/${id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      setDoctors((prev) => prev.map((d) => (d._id === id ? data.doctor : d)));
    } catch (err) {
      setError(err.message);
    }
  };

  const advanceStatus = async (id, currentStatus) => {
    const nextStatus = nextStatusMap[currentStatus];
    if (!nextStatus) return;
    setError('');
    try {
      const data = await request(`/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus }),
      });
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: data.appointment.status } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const activeCount = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  ).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <section className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Clinic Tools</p>
        <h1 className="mt-1 text-3xl font-bold text-[#0f2942]">Doctor dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Appointment management, doctor availability, and step-by-step patient visit progression.
        </p>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner label="Loading clinic queue…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <DashboardCard
              title="Total Doctors"
              value={doctors.length}
              subtitle={`${doctors.filter((d) => d.isAvailable).length} available`}
              icon={Stethoscope}
              accent="navy"
            />
            <DashboardCard
              title="Active Queue"
              value={activeCount}
              subtitle="Booked / Checked-in / Active"
              icon={Users}
              accent="teal"
            />
            <DashboardCard
              title="Completed Visits"
              value={completedCount}
              icon={CheckCircle2}
              accent="navy"
            />
          </div>

          <div>
            <h2 className="mb-3 text-lg font-bold text-[#0f2942]">Doctor availability</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doc) => (
                <article
                  key={doc._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-teal-700">{doc.specialization}</p>
                      <h3 className="mt-0.5 text-base font-bold text-[#0f2942]">{doc.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">Fee: ₹{doc.consultationFee}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                        doc.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAvailability(doc._id)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-[#0f2942] transition hover:bg-[#0f2942] hover:text-white cursor-pointer"
                  >
                    {doc.isAvailable ? 'Mark unavailable' : 'Mark available'}
                  </button>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-1 text-lg font-bold text-[#0f2942]">
              Appointment management &amp; Patient status updates
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Flow: Booked → Checked-in → In-consultation → Completed
            </p>
            {appointments.length === 0 ? (
              <EmptyState title="No appointments in queue" />
            ) : (
              <div className="grid gap-4">
                {appointments.map((appt) => {
                  const nextStatus = nextStatusMap[appt.status];
                  return (
                    <article
                      key={appt._id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold text-teal-700">
                            {appt.appointmentNo} · {appt.doctorId?.name || 'Doctor'}
                          </p>
                          <h3 className="mt-1 text-lg font-bold text-[#0f2942]">
                            {appt.patientId?.name || 'Patient'}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          {appt.visitType === 'video' && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800">
                              <Video className="h-3 w-3" />
                              VIDEO
                            </span>
                          )}
                          <StatusBadge status={appt.status} />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
                        <div className="flex flex-wrap items-center gap-4">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-teal-600" />
                            {new Date(appt.date).toLocaleDateString('en-GB')}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-teal-600" />
                            {appt.timeSlot}
                          </span>
                          <span className="font-semibold text-[#0f2942]">₹{appt.fee}</span>
                        </div>
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => advanceStatus(appt._id, appt.status)}
                            className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700 cursor-pointer"
                          >
                            Move to {nextStatus}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
