import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, PackageOpen, ScanSearch, Search, Sparkles } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { fetchItems, deleteItem } from '@/lib/data';
import type { Item } from '@/lib/types';
import ItemCard from '@/components/ItemCard';
import EmptyState from '@/components/EmptyState';

interface Stats {
  lost: number;
  found: number;
  open: number;
  recovered: number;
}

export default function DashboardPage() {
  const { user, pushToast } = useApp();
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchItems()
      .then((rows) => setItems(rows))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load reports.'))
      .finally(() => setLoading(false));
  }, []);

  const myItems = useMemo(
    () => (user ? items.filter((i) => i.user_id === user.id) : []),
    [items, user],
  );

  const stats: Stats = useMemo(
    () => ({
      lost: myItems.filter((i) => i.type === 'lost').length,
      found: myItems.filter((i) => i.type === 'found').length,
      open: myItems.filter((i) => i.status === 'open').length,
      recovered: myItems.filter((i) => i.status === 'recovered').length,
    }),
    [myItems],
  );

  const filtered = useMemo(() => {
    return myItems.filter((i) => {
      if (typeFilter !== 'all' && i.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          (i.location ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myItems, query, typeFilter, categoryFilter]);

  const categories = useMemo(
    () => [...new Set(myItems.map((i) => i.category))].sort(),
    [myItems],
  );

  const recent = useMemo(() => items.filter((i) => i.type === 'found').slice(0, 3), [items]);

  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Delete the report "${item.name}"? This cannot be undone.`)) return;
    try {
      await deleteItem(item.id);
      setItems((list) => list.filter((i) => i.id !== item.id));
      pushToast('success', 'Report deleted.');
    } catch (e) {
      pushToast('error', e instanceof Error ? e.message : 'Could not delete the report.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24">
        <EmptyState
          icon={<Search size={24} />}
          title="Sign in to see your dashboard"
          message="Your reports, matches and notifications live here once you sign in."
          actionLabel="Sign in"
          actionTo="/login"
        />
      </div>
    );
  }

  const statCards = [
    { label: 'My lost items', value: stats.lost, accent: 'text-rose-300' },
    { label: 'My found items', value: stats.found, accent: 'text-cyan-300' },
    { label: 'Open cases', value: stats.open, accent: 'text-violet-300' },
    { label: 'Recovered', value: stats.recovered, accent: 'text-emerald-300' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Welcome back, <span className="text-gradient">{user.displayName}</span>
          </h1>
          <p className="text-slate-400 mt-1.5 text-sm">
            Here is the state of your cases. The matching engine never sleeps.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/report/lost" className="btn btn-primary !py-2.5">
            <PackageOpen size={15} /> Report lost
          </Link>
          <Link to="/report/found" className="btn btn-secondary !py-2.5">
            <ScanSearch size={15} /> Report found
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="glass border-rose-500/40 p-4 mt-6 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {statCards.map((s) => (
          <div key={s.label} className="glass glass-hover p-5">
            <p className={`text-3xl font-bold font-display ${s.accent}`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* My reports with search + filters */}
      <section className="mt-12" aria-label="My reports">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">My reports</h2>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                className="field !pl-10 !py-2 w-full sm:w-56"
                placeholder="Search my reports…"
                aria-label="Search my reports"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="field !py-2 sm:w-36"
              aria-label="Filter by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | 'lost' | 'found')}
            >
              <option value="all">All types</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>
            <select
              className="field !py-2 sm:w-40"
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass aspect-[16/11] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title={myItems.length === 0 ? 'No reports yet' : 'Nothing matches those filters'}
              message={
                myItems.length === 0
                  ? 'Report something lost or found and the detective will start scanning for matches.'
                  : 'Try clearing the search box or choosing a different category.'
              }
              actionLabel={myItems.length === 0 ? 'Browse AI matches' : undefined}
              actionTo={myItems.length === 0 ? '/matches' : undefined}
            />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {filtered.slice(0, 8).map((item) => (
              <ItemCard key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        )}
        {myItems.length > 8 && (
          <p className="text-xs text-slate-500 mt-3">
            Showing the 8 most recent of {myItems.length} reports.
          </p>
        )}
      </section>

      {/* Recent community activity */}
      <section className="mt-14" aria-label="Recent community activity">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Latest community finds</h2>
          <button
            onClick={() => navigate('/matches')}
            className="text-sm text-violet-300 hover:text-violet-200 flex items-center gap-1 transition"
          >
            View matches <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          {recent.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* AI teaser */}
      <section className="mt-14 glass p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none" />
        <div className="relative">
          <p className="badge badge-cyan"><Sparkles size={12} /> AI feature</p>
          <h2 className="text-xl font-semibold text-white mt-3">
            Let the AI scan every report for you
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-lg">
            The matching engine compares images, wording, places and dates, then explains exactly
            why two reports might belong together.
          </p>
        </div>
        <Link to="/matches" className="btn btn-primary relative shrink-0">
          Open AI matches <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}
