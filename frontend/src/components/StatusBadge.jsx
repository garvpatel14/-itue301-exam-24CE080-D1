const colorMap = {
  booked: 'bg-blue-100 text-blue-800 border-blue-200',
  'checked-in': 'bg-teal-100 text-teal-800 border-teal-200',
  'in-consultation': 'bg-orange-100 text-orange-800 border-orange-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function StatusBadge({ status }) {
  const classes = colorMap[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${classes}`}
    >
      {status}
    </span>
  );
}
