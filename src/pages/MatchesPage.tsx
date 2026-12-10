import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ScanSearch, Sparkles, TrendingUp } from 'lucide-react';
import { fetchItems } from '@/lib/data';
import { computeDemoMatch } from '@/lib/matching';
import type { Item } from '@/lib/types';
import { useApp } from '@/lib/app-context';
import ItemCard from '@/components/ItemCard';
import EmptyState from '@/components/EmptyState';

interface Pairing {
  lost: Item;
  found: Item;
  score: number;
  reasons: string[];
  engine: 'gemini' | 'demo';
}

export default function MatchesPage() {
  const { pushToast } = useApp();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [pairings, setPairings] = useState<Pairing[] | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    fetchItems()
      .then((rows) => setItems(rows))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load reports.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))].sort(), [items]);

  const runScan = () => {
    setRunning(true);
    // Give the UI a frame to show the scanning state before the (potentially
    // AI-backed) computation starts.
    window.setTimeout(() => {
      try {
        const lostItems = items.filter((i) => i.type === 'lost' && i.status !== 'archived');
        const foundItems = items.filter((i) => i.type === 'found' && i.status !== 'archived');
        const pairs: Pairing[] = [];
        for (const lost of lostItems) {
          for (const found of foundItems) {
            if (lost.category !== found.category) continue;
            const result = computeDemoMatch(lost, found);
            if (result.score >= 35) {
              pairs.push({
                lost,
                found,
                score: result.score,
                reasons: result.reasons,
                engine: result.engine,
              });
            }
          }
        }
        pairs.sort((a, b) => b.score - a.score);
        setPairings(pairs);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'The scan failed.');
      } finally {
        setRunning(false);
      }
    }, 350);
  };

  const filtered = useMemo(() => {
    if (!pairings) return [];
    return pairings.filter((p) => {
      if (categoryFilter !== 'all' && p.lost.category !== categoryFilter) return false;
      if (dateFilter && p.lost.last_seen_date !== dateFilter) return false;
      if (locationFilter) {
        const q = locationFilter.toLowerCase();
        const inLost = (p.lost.location ?? '').toLowerCase().includes(q);
        const inFound = (p.found.location ?? '').toLowerCase().includes(q);
        if (!inLost && !inFound) return false;
      }
      return true;
    });
  }, [pairings, categoryFilter, dateFilter, locationFilter]);

  const dates = useMemo(
    () =>
      [
        ...new Set(
          items
            .filter((i) => i.last_seen_date)
            .map((i) => i.last_seen_date as string),
        ),
      ].sort(),
    [items],
  );

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="glass h-40 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div role="alert" className="glass border-rose-500/40 p-4 text-sm text-rose-300">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-glow">
          <Sparkles size={19} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">AI Smart Matching</h1>
          <p className="text-sm text-slate-400">
            Cross-referencing every lost report against every found report.
          </p>
        </div>
      </div>

      <div className="glass p-6 mt-8">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1">
            <h2 className="font-semibold text-white">Start a matching scan</h2>
            <p className="text-sm text-slate-400 mt-1">
              The engine compares category, distinctive wording, locations and dates, then scores
              each pair. Lower scores are shown as suggestions, never as confirmed matches.
            </p>
          </div>
          <button onClick={runScan} disabled={running} className="btn btn-primary shrink-0">
            {running ? (
              <>
                <ScanSearch size={16} className="animate-pulse" /> Scanning…
              </>
            ) : (
              <>
                <ScanSearch size={16} /> Run matching scan
              </>
            )}
          </button>
        </div>
      </div>

      {pairings && (
        <>
          <div className="grid sm:grid-cols-3 gap-3 mt-6">
            <input
              type="search"
              className="field !py-2"
              placeholder="Filter by location…"
              aria-label="Filter matches by location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
            <select
              className="field !py-2"
              aria-label="Filter matches by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              className="field !py-2"
              aria-label="Filter matches by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="">All dates</option>
              {dates.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={<ScanSearch size={24} />}
                title="No matches passed the filters"
                message="Try loosening the location or date filters, or run the scan again after more reports arrive."
              />
            </div>
          ) : (
            <div className="space-y-4 mt-6">
              {filtered.map((p) => (
                <div
                  key={`${p.lost.id}-${p.found.id}`}
                  className="glass glass-hover p-5"
                >
                  <div className="flex flex-col lg:flex-row gap-5">
                    {/* Lost side */}
                    <Link to={`/items/${p.lost.id}`} className="flex gap-4 flex-1 min-w-0 group">
                      <div className="w-24 h-20 rounded-lg overflow-hidden bg-night-700 shrink-0">
                        {p.lost.image_url && (
                          <img src={p.lost.image_url} alt={p.lost.name} className="w-full h-full object-cover" loading="lazy" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="badge badge-rose">Lost</span>
                        <h3 className="font-semibold text-white mt-1 truncate group-hover:text-violet-200 transition">
                          {p.lost.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">{p.lost.location}</p>
                      </div>
                    </Link>

                    {/* Score */}
                    <div className="flex lg:flex-col items-center justify-center gap-2 lg:w-36 shrink-0 lg:border-x lg:border-white/5 lg:px-4 py-2 lg:py-0">
                      <div className="flex items-center gap-1.5 text-2xl font-bold font-display text-gradient">
                        <TrendingUp size={18} /> {p.score}%
                      </div>
                      <span className={p.score >= 75 ? 'badge badge-green' : p.score >= 50 ? 'badge badge-amber' : 'badge badge-slate'}>
                        {p.score >= 75 ? 'Strong match' : p.score >= 50 ? 'Possible match' : 'Suggestion'}
                      </span>
                      {p.engine === 'demo' && (
                        <span className="badge badge-slate text-[10px]">Demo engine</span>
                      )}
                    </div>

                    {/* Found side */}
                    <Link to={`/items/${p.found.id}`} className="flex gap-4 flex-1 min-w-0 group lg:justify-end">
                      <div className="min-w-0 lg:text-right order-2 lg:order-1">
                        <span className="badge badge-cyan">Found</span>
                        <h3 className="font-semibold text-white mt-1 truncate group-hover:text-cyan-200 transition">
                          {p.found.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">{p.found.location}</p>
                      </div>
                      <div className="w-24 h-20 rounded-lg overflow-hidden bg-night-700 shrink-0 order-1 lg:order-2">
                        {p.found.image_url && (
                          <img src={p.found.image_url} alt={p.found.name} className="w-full h-full object-cover" loading="lazy" />
                        )}
                      </div>
                    </Link>
                  </div>

                  <ul className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-2">
                    {p.reasons.slice(0, 3).map((r) => (
                      <li key={r} className="badge badge-violet !font-normal normal-case">
                        {r}
                      </li>
                    ))}
                  </ul>

                  <div className="flex justify-end mt-3">
                    <Link to={`/items/${p.lost.id}?compare=${p.found.id}`} className="btn btn-secondary !py-2 !px-4 text-[13px]">
                      Compare details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="flex items-start gap-2 text-xs text-slate-500 mt-6 leading-relaxed">
            <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
            Matches are AI-generated suggestions to help you reconnect — they are not proof of
            ownership. Always verify through private questions before handing anything over, and
            arrange handovers in a safe, public or supervised place.
          </p>
        </>
      )}

      {!pairings && !running && (
        <div className="mt-8">
          <EmptyState
            icon={<ScanSearch size={24} />}
            title="The scan hasn't run yet"
            message="Press the button above and the detective will cross-examine every lost and found report in the system."
          />
          {items.length > 0 && (
            <section aria-label="Latest reports" className="mt-10">
              <h2 className="text-xl font-semibold text-white">Latest reports on file</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
                {items.slice(0, 4).map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
