import { useEffect, useState } from 'react';
import { CalendarCheck, Stethoscope, Users } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../context/AuthContext';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/admin/overview', { headers: { Authorization: `Bearer ${token}` } })
      .then((data) => setOverview(data))
      .catch((err) => setError(err.message || 'Unable to load admin overview.'))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Administration</p>
        <h1 className="mt-1 text-3xl font-bold text-[#0f2942]">Admin dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Clinic-wide metrics, doctor availability, and appointment overview.
        </p>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner label="Loading clinic metrics…" />
      ) : (
        overview && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <DashboardCard
                title="Total Patients"
                value={overview.stats.totalPatients}
                icon={Users}
                accent="navy"
              />
              <DashboardCard
                title="Total Doctors"
                value={overview.stats.totalDoctors}
                subtitle={`${overview.doctors.filter((d) => d.isAvailable).length} currently available`}
                icon={Stethoscope}
                accent="teal"
              />
              <DashboardCard
                title="Total Appointments"
                value={overview.stats.totalAppointments}
                icon={CalendarCheck}
                accent="navy"
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-[#0f2942]">Doctor availability</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {overview.doctors.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-semibold text-[#0f2942]">{doc.name}</p>
                      <p className="text-xs text-slate-500">
                        {doc.specialization} · ₹{doc.consultationFee}
                      </p>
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
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
              <h2 className="mb-4 text-lg font-bold text-[#0f2942]">Appointment overview</h2>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">No.</th>
                    <th className="py-2.5 pr-4">Patient</th>
                    <th className="py-2.5 pr-4">Doctor</th>
                    <th className="py-2.5 pr-4">Date &amp; Slot</th>
                    <th className="py-2.5 pr-4">Type</th>
                    <th className="py-2.5 pr-4">Fee</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.appointments.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-medium text-teal-700">{a.appointmentNo}</td>
                      <td className="py-3 pr-4">{a.patientId?.name || 'Patient'}</td>
                      <td className="py-3 pr-4">{a.doctorId?.name || 'Doctor'}</td>
                      <td className="py-3 pr-4">
                        {new Date(a.date).toLocaleDateString('en-GB')} · {a.timeSlot}
                      </td>
                      <td className="py-3 pr-4 capitalize">{a.visitType}</td>
                      <td className="py-3 pr-4 font-semibold">₹{a.fee}</td>
                      <td className="py-3">
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      )}
    </section>
  );
}
