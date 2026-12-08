import { Calendar, Clock, IndianRupee, Video, XCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-700">{appointmentNo}</p>
          <h3 className="mt-1 text-lg font-bold text-[#0f2942]">{doctorName}</h3>
          {specialization && <p className="text-xs text-slate-500">{specialization}</p>}
        </div>
        <div className="flex items-center gap-2">
          {visitType === 'video' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800 border border-purple-200">
              <Video className="h-3 w-3" />
              VIDEO
            </span>
          )}
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-teal-600" />
          {new Date(date).toLocaleDateString('en-GB')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-teal-600" />
          {timeSlot}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#0f2942]">
          <IndianRupee className="h-3.5 w-3.5 text-teal-600" />
          {fee}
        </span>
        <span className="capitalize text-xs text-slate-500">({visitType})</span>
      </div>

      {status === 'booked' && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => onCancel(appointmentNo)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
