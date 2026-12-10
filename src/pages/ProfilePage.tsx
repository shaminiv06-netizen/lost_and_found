import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Save, User as UserIcon } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import ItemCard from '@/components/ItemCard';
import { fetchItems, deleteItem } from '@/lib/data';
import type { Item } from '@/lib/types';

export default function ProfilePage() {
  const { user, profile, updateProfile, pushToast, signOut } = useApp();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [notifyMatches, setNotifyMatches] = useState(true);
  const [notifyInterest, setNotifyInterest] = useState(true);
  const [notifyStatus, setNotifyStatus] = useState(true);
  const [busy, setBusy] = useState(false);
  const [myReports, setMyReports] = useState<Item[]>([]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? '');
      setNotifyMatches(profile.notify_matches);
      setNotifyInterest(profile.notify_interest);
      setNotifyStatus(profile.notify_status);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    fetchItems()
      .then((rows) => setMyReports(rows.filter((i) => i.user_id === user.id)))
      .catch(() => setMyReports([]));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Sign in to manage your profile</h1>
        <button onClick={() => navigate('/login')} className="btn btn-primary mt-5">Sign in</button>
      </div>
    );
  }

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      pushToast('error', 'Please provide your name.');
      return;
    }
    setBusy(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        notify_matches: notifyMatches,
        notify_interest: notifyInterest,
        notify_status: notifyStatus,
      });
      pushToast('success', 'Settings saved.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Delete the report "${item.name}"?`)) return;
    try {
      await deleteItem(item.id);
      setMyReports((list) => list.filter((i) => i.id !== item.id));
      pushToast('success', 'Report deleted.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not delete the report.');
    }
  };

  const toggles = [
    { label: 'New possible matches', value: notifyMatches, set: setNotifyMatches },
    { label: 'Match interest received', value: notifyInterest, set: setNotifyInterest },
    { label: 'Recovery status updates', value: notifyStatus, set: setNotifyStatus },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-10">
      <section className="glass p-7" aria-label="Profile information">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/50 to-cyan-500/40 border border-white/15 flex items-center justify-center text-xl font-bold text-white">
            {user.displayName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user.displayName}</h1>
            <p className="text-sm text-slate-400">{user.email}</p>
            {user.demo && <span className="badge badge-slate mt-1.5">Demo session</span>}
          </div>
        </div>

        <form onSubmit={save} className="mt-6 space-y-4">
          <div>
            <label htmlFor="pf-name" className="field-label">Display name</label>
            <div className="relative">
              <UserIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="pf-name"
                className="field !pl-10"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">
            <Save size={15} /> {busy ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </section>

      <section aria-label="My reports">
        <h2 className="text-xl font-semibold text-white">My reports</h2>
        {myReports.length === 0 ? (
          <p className="text-sm text-slate-400 mt-3">
            No reports yet.{' '}
            <button
              className="text-violet-300 hover:text-violet-200 underline underline-offset-2"
              onClick={() => navigate('/report/lost')}
            >
              File your first one
            </button>
            .
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
            {myReports.map((item) => (
              <ItemCard key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </section>

      <section className="glass p-7" aria-label="Notification preferences">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <Bell size={18} className="text-violet-300" /> Notification preferences
        </h2>
        <div className="mt-5 space-y-3">
          {toggles.map((t) => (
            <label key={t.label} className="flex items-center justify-between glass p-4 cursor-pointer hover:border-violet-400/30 transition">
              <span className="text-sm text-slate-200">{t.label}</span>
              <input
                type="checkbox"
                checked={t.value}
                onChange={(e) => t.set(e.target.checked)}
                className="w-4 h-4 accent-violet-500"
              />
            </label>
          ))}
        </div>
        <button onClick={save} disabled={busy} className="btn btn-secondary mt-5">
          <Save size={15} /> Save preferences
        </button>
      </section>

      <section aria-label="Session">
        <button onClick={handleSignOut} className="btn btn-danger w-full">
          <LogOut size={15} /> Sign out of this device
        </button>
      </section>
    </div>
  );
}
