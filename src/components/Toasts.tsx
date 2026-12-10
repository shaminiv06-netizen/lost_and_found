import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useApp } from '@/lib/app-context';

export default function Toasts() {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  const icons = {
    success: <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />,
    error: <XCircle size={17} className="text-rose-400 shrink-0" />,
    info: <Info size={17} className="text-cyan-400 shrink-0" />,
  };

  return (
    <div aria-live="polite" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-full max-w-sm px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="toast-in flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#12162b] px-4 py-3 text-sm text-slate-200 shadow-card"
        >
          {icons[t.kind]}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
