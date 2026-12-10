import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, Handshake, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import EmptyState from '@/components/EmptyState';

const ICONS = {
  match: { icon: Sparkles, className: 'text-violet-300 bg-violet-500/15 border-violet-400/30' },
  interest: { icon: Handshake, className: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30' },
  status: { icon: TrendingUp, className: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30' },
  system: { icon: Bell, className: 'text-slate-300 bg-white/5 border-white/15' },
};

export default function NotificationsPage() {
  const { user, notifications, loadingAuth, markNotificationRead, markAllRead } = useApp();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!user && !loadingAuth) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <EmptyState
          icon={<Bell size={24} />}
          title="Sign in to see notifications"
          message="Match alerts, interest replies and recovery updates land here."
          actionLabel="Sign in"
          actionTo="/login"
        />
      </div>
    );
  }

  const handleRead = async (id: string) => {
    setBusyId(id);
    try {
      await markNotificationRead(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Notifications</h1>
          <p className="text-sm text-slate-400 mt-1">
            {notifications.filter((n) => !n.read).length} unread
          </p>
        </div>
        {notifications.length > 0 && (
          <button onClick={markAllRead} className="btn btn-secondary !py-2 !px-4 text-[13px]">
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Bell size={24} />}
            title="All quiet on the case board"
            message="When the engine finds a match or someone reacts to your report, you will hear it here first."
            actionLabel="Run a matching scan"
            actionTo="/matches"
          />
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {notifications.map((n) => {
            const meta = ICONS[n.type] ?? ICONS.system;
            return (
              <li
                key={n.id}
                className={`glass p-4 flex items-start gap-4 transition ${
                  n.read ? 'opacity-60' : 'border-violet-400/25'
                }`}
              >
                <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.className}`}>
                  <meta.icon size={16} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white text-sm">{n.title}</p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse-dot" />}
                  </div>
                  {n.body && <p className="text-sm text-slate-400 mt-1 leading-relaxed">{n.body}</p>}
                  <p className="text-[11px] text-slate-600 mt-1.5">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                  <div className="flex gap-3 mt-2.5">
                    {n.link && (
                      <Link to={n.link} className="text-xs text-violet-300 hover:text-violet-200 font-medium transition">
                        View
                      </Link>
                    )}
                    {!n.read && (
                      <button
                        onClick={() => handleRead(n.id)}
                        disabled={busyId === n.id}
                        className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition disabled:opacity-50"
                      >
                        <Check size={12} /> Mark read
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
