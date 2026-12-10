import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Flag, Search, Shield, Trash2 } from 'lucide-react';
import { fetchItems, updateItem, deleteItem } from '@/lib/data';
import type { Item } from '@/lib/types';
import { useApp } from '@/lib/app-context';
import EmptyState from '@/components/EmptyState';

function isSuspicious(item: Item): boolean {
  const text = `${item.name} ${item.description} ${item.location ?? ''}`.toLowerCase();
  const contactPhrases = ['contact me at', 'call me', 'whatsapp', 'wire the', 'send money', 'deposit first', 'claim fee'];
  return contactPhrases.some((p) => text.includes(p)) || text.length < 30;
}

export default function AdminPage() {
  const { user, pushToast } = useApp();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');

  useEffect(() => {
    fetchItems()
      .then((rows) => setItems(rows))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load reports.'))
      .finally(() => setLoading(false));
  }, []);

  const suspicious = useMemo(() => items.filter(isSuspicious), [items]);

  const stats = useMemo(
    () => ({
      total: items.length,
      lost: items.filter((i) => i.type === 'lost').length,
      found: items.filter((i) => i.type === 'found').length,
      recovered: items.filter((i) => i.status === 'recovered').length,
      flagged: items.filter((i) => i.flagged).length,
    }),
    [items],
  );

  const filtered = useMemo(
    () =>
      items
        .filter((i) => (typeFilter === 'all' ? true : i.type === typeFilter))
        .filter((i) =>
          query.trim()
            ? `${i.name} ${i.description} ${i.category}`.toLowerCase().includes(query.toLowerCase())
            : true,
        ),
    [items, query, typeFilter],
  );

  const toggleFlag = async (item: Item) => {
    try {
      const nextFlag = !item.flagged;
      setItems((list) =>
        list.map((i) => (i.id === item.id ? { ...i, flagged: nextFlag } : i)),
      );
      await updateItem(item.id, { flagged: nextFlag, flag_reason: nextFlag ? 'Flagged by moderator' : null });
      pushToast('success', nextFlag ? 'Report flagged for review.' : 'Flag removed.');
    } catch (e) {
      pushToast('error', e instanceof Error ? e.message : 'Could not update the report.');
    }
  };

  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Permanently delete "${item.name}"?`)) return;
    try {
      await deleteItem(item.id);
      setItems((list) => list.filter((i) => i.id !== item.id));
      pushToast('success', 'Report removed.');
    } catch (e) {
      pushToast('error', e instanceof Error ? e.message : 'Could not delete the report.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20">
        <EmptyState
          icon={<Shield size={24} />}
          title="Moderation area"
          message="Sign in to review reports, flag suspicious submissions and manage the case board."
          actionLabel="Sign in"
          actionTo="/login"
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-500 to-violet-500 flex items-center justify-center">
          <Shield size={19} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-sm text-slate-400">Moderation tools for the case board.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="glass border-rose-500/40 p-4 mt-6 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
        {[
          { label: 'Total reports', value: stats.total, accent: 'text-white' },
          { label: 'Lost', value: stats.lost, accent: 'text-rose-300' },
          { label: 'Found', value: stats.found, accent: 'text-cyan-300' },
          { label: 'Recovered', value: stats.recovered, accent: 'text-emerald-300' },
          { label: 'Flagged', value: stats.flagged, accent: 'text-amber-300' },
        ].map((s) => (
          <div key={s.label} className="glass glass-hover p-5">
            <p className={`text-3xl font-bold font-display ${s.accent}`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {suspicious.length > 0 && (
        <section className="glass p-5 mt-6 border-amber-400/25" aria-label="Suspicious reports">
          <h2 className="font-semibold text-amber-300 flex items-center gap-2 text-sm">
            <AlertTriangle size={15} /> Suspicious or possibly duplicate reports
          </h2>
          <ul className="mt-3 space-y-2">
            {suspicious.slice(0, 4).map((s) => (
              <li key={s.id} className="text-sm text-slate-300 flex flex-wrap items-center gap-2">
                <Flag size={13} className="text-amber-400" />
                <span className="font-medium">{s.name}</span>
                <span className="text-slate-500 text-xs">— flagged automatically for review</span>
                <Link to={`/items/${s.id}`} className="text-xs text-violet-300 hover:text-violet-200 ml-auto">
                  Inspect
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10" aria-label="Report moderation">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              className="field !pl-10 !py-2"
              placeholder="Search all reports…"
              aria-label="Search all reports"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="field !py-2 sm:w-36"
            aria-label="Filter reports by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'lost' | 'found')}
          >
            <option value="all">All types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </div>

        {loading ? (
          <div className="glass h-40 mt-5 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="mt-5">
            <EmptyState title="No reports found" message="Adjust the search or filter to see reports." />
          </div>
        ) : (
          <div className="glass mt-5 overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs text-slate-500 uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 15).map((i) => (
                  <tr key={i.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition">
                    <td className="px-5 py-3">
                      <Link to={`/items/${i.id}`} className="text-slate-200 hover:text-violet-300 transition font-medium">
                        {i.name}
                      </Link>
                      {i.is_demo && <span className="badge badge-slate ml-2 !text-[10px]">Demo</span>}
                      {i.flagged && <span className="badge badge-amber ml-1 !text-[10px]">Flagged</span>}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`badge ${i.type === 'lost' ? 'badge-rose' : 'badge-cyan'}`}>{i.type}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-400">{i.category}</td>
                    <td className="px-5 py-3">
                      <span className={i.status === 'recovered' ? 'badge badge-green' : 'badge badge-slate'}>{i.status}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => toggleFlag(i)}
                          aria-label={i.flagged ? `Unflag ${i.name}` : `Flag ${i.name}`}
                          className={`p-2 rounded-lg transition ${
                            i.flagged ? 'text-amber-300 bg-amber-500/10' : 'text-slate-500 hover:text-amber-300 hover:bg-amber-500/10'
                          }`}
                        >
                          <Flag size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(i)}
                          aria-label={`Delete ${i.name}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 15 && (
              <p className="px-5 py-3 text-xs text-slate-500 border-t border-white/5">
                Showing 15 of {filtered.length} reports.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
