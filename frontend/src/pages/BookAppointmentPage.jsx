import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, IndianRupee, Loader2, Stethoscope, Video } from 'lucide-react';
import { request } from '../api';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    doctorId: '',
    date: '',
    timeSlot: '09:00',
    visitType: 'in-person',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    request('/doctors')
      .then((d) => setDoctors(d.doctors))
      .catch(() => setError('Unable to load doctors.'))
      .finally(() => setLoadingDoctors(false));
  }, []);

  const doctor = doctors.find((d) => d._id === form.doctorId);
  const fee = doctor
    ? form.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee
    : 0;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const data = await request('/appointments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      setMessage(`Booking confirmed — appointment no. ${data.appointment.appointmentNo}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">New Visit</p>
        <h1 className="mt-1 text-3xl font-bold text-[#0f2942]">Book an appointment</h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose a specialist, select an available time slot, and pick in-person or video care.
        </p>
      </div>

      {loadingDoctors ? (
        <LoadingSpinner label="Loading available specialists…" />
      ) : (
        <form
          onSubmit={submit}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
        >
          <ErrorMessage message={error} />
          {message && (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{message}</span>
            </div>
          )}

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Choose doctor
            </span>
            <select
              required
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="">Select a specialist</option>
              {doctors.map((d) => (
                <option disabled={!d.isAvailable} key={d._id} value={d._id}>
                  {d.name} · {d.specialization} (₹{d.consultationFee}){' '}
                  {!d.isAvailable ? '— Unavailable' : ''}
                </option>
              ))}
            </select>
          </label>

          {doctor && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <div className="flex items-center gap-2 text-[#0f2942] font-medium">
                <Stethoscope className="h-4 w-4 text-teal-600" />
                <span>{doctor.specialization}</span>
              </div>
              <span className="text-slate-600">
                Standard consultation fee:{' '}
                <strong className="text-[#0f2942]">₹{doctor.consultationFee}</strong>
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-teal-600" />
                Date
              </span>
              <input
                required
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </label>

            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <Clock className="h-3.5 w-3.5 text-teal-600" />
                Time slot
              </span>
              <select
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              >
                {slots.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Visit type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, visitType: 'in-person' })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  form.visitType === 'in-person'
                    ? 'border-[#0f2942] bg-[#0f2942] text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Stethoscope className="h-4 w-4" />
                In-person
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, visitType: 'video' })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  form.visitType === 'video'
                    ? 'border-teal-700 bg-teal-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Video className="h-4 w-4" />
                Video consultation
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-[#0f2942]">Payable fee: ₹{fee || '—'}</p>
              <p className="text-xs text-teal-800">
                {form.visitType === 'video' && doctor
                  ? '20% video-visit discount applied'
                  : 'Standard clinic consultation rate'}
              </p>
            </div>
            <div className="flex items-center text-2xl font-bold text-teal-700">
              <IndianRupee className="h-5 w-5" />
              <span>{fee || '—'}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!doctor || submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2942] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173b5e] disabled:opacity-50 cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Confirming…' : 'Confirm booking'}
          </button>
        </form>
      )}
    </section>
  );
}
