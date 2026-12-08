import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No records found', description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-12 px-6 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-500">
        <Inbox className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-500 max-w-sm">{description}</p>}
    </div>
  );
}
