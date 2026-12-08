export default function DashboardCard({ title, value, subtitle, icon: Icon, accent = 'teal' }) {
  const accentStyles =
    accent === 'navy'
      ? 'bg-[#0f2942]/10 text-[#0f2942]'
      : 'bg-teal-50 text-teal-700';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-[#0f2942]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl p-3 ${accentStyles}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
}
