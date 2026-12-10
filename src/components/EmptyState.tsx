import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({ title, message, actionLabel, actionTo, icon }: EmptyStateProps) {
  return (
    <div className="glass p-10 text-center flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-400/25 flex items-center justify-center text-violet-300">
        {icon ?? <SearchX size={24} />}
      </div>
      <h3 className="mt-4 font-semibold text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-400 max-w-sm">{message}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
