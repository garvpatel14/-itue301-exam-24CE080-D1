import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-10 text-slate-600">
      <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
