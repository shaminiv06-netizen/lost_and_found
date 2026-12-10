import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  Handshake,
  MapPin,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { fetchItems, expressInterest } from '@/lib/data';
import { computeDemoMatch, matchKey } from '@/lib/matching';
import type { Item } from '@/lib/types';
import Modal from '@/components/Modal';

function SidePanel({ item, label, badgeClass }: { item: Item; label: string; badgeClass: string }) {
  return (
    <div className="glass p-5 flex-1 min-w-0">
      <span className={`badge ${badgeClass}`}>{label}</span>
      <div className="mt-3 rounded-xl overflow-hidden bg-night-700 aspect-[16/10]">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600 text-sm">
            No photo provided
          </div>
        )}
      </div>
      <h3 className="font-semibold text-white mt-3">{item.name}</h3>
      <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{item.description}</p>
      <div className="mt-3 space-y-1.5 text-xs text-slate-500">
        <p className="flex items-center gap-1.5">
          <CalendarDays size={12} /> {item.last_seen_date ?? 'Date not given'}
        </p>
        <p className="flex items-center gap-1.5">
          <MapPin size={12} /> {item.location ?? 'Location not given'}
        </p>
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const compareId = params.get('compare');
  const { user, pushToast } = useApp();
  const navigate = useNavigate();

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchItems()
      .then((rows) => setItems(rows))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load this report.'))
      .finally(() => setLoading(false));
  }, []);

  const item = useMemo(() => items.find((i) => i.id === id) ?? null, [items, id]);
  const counterpart = useMemo(
    () => (compareId ? (items.find((i) => i.id === compareId) ?? null) : null),
    [items, compareId],
  );

  const analysis = useMemo(() => {
    if (!item || !counterpart) return null;
    const lost = item.type === 'lost' ? item : counterpart;
    const found = item.type === 'lost' ? counterpart : item;
    return computeDemoMatch(lost, found);
  }, [item, counterpart]);

  const submitInterest = useCallback(async () => {
    if (!item || !counterpart || !user) return;
    if (message.trim().length < 10) {
      setFormError('Write a short note (10+ characters) explaining who you are.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(contactEmail)) {
      setFormError('Add a valid email so the other side can reply safely.');
      return;
    }
    setBusy(true);
    try {
      const lost = item.type === 'lost' ? item : counterpart;
      const found = item.type === 'lost' ? counterpart : item;
      await expressInterest(lost, found, user.id, counterpart.user_id, message.trim(), contactEmail.trim());
      pushToast('success', 'Interest sent. The other side can now reply privately.');
      setModalOpen(false);
      setMessage('');
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not send your interest.');
    } finally {
      setBusy(false);
    }
  }, [item, counterpart, user, message, contactEmail, pushToast]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="glass h-72 animate-pulse" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <div role="alert" className="glass p-6 text-center">
          <AlertTriangle className="mx-auto text-amber-400" size={26} />
          <h1 className="text-xl font-semibold text-white mt-3">Case not found</h1>
          <p className="text-sm text-slate-400 mt-1.5">
            {error ?? 'This report may have been removed.'}
          </p>
          <button onClick={() => navigate('/matches')} className="btn btn-primary mt-5">
            Back to matches
          </button>
        </div>
      </div>
    );
  }

  const isLost = item.type === 'lost';

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Link to="/matches" className="text-sm text-slate-400 hover:text-white flex items-center gap-1.5 transition mb-6">
        <ArrowLeftRight size={14} className="rotate-180" /> Back to all matches
      </Link>

      {!counterpart && (
        <div className="glass p-6 md:p-8">
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <SidePanel item={item} label={isLost ? 'Lost' : 'Found'} badgeClass={isLost ? 'badge-rose' : 'badge-cyan'} />
            <div>
              <p className="badge badge-violet"><Sparkles size={12} /> Case file</p>
              <h1 className="text-2xl font-bold text-white mt-4">{item.name}</h1>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">{item.description}</p>
              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex gap-2">
                  <dt className="text-slate-500 w-28 shrink-0">Category</dt>
                  <dd className="text-slate-300">{item.category}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-slate-500 w-28 shrink-0">Status</dt>
                  <dd>
                    <span className={item.status === 'recovered' ? 'badge badge-green' : 'badge badge-slate'}>
                      {item.status}
                    </span>
                  </dd>
                </div>
                {item.is_demo && (
                  <div className="flex gap-2">
                    <dt className="text-slate-500 w-28 shrink-0">Record</dt>
                    <dd><span className="badge badge-slate">Demo data</span></dd>
                  </div>
                )}
              </dl>
              <Link to="/matches" className="btn btn-primary mt-6">
                <ScanSearch size={15} /> Run a matching scan
              </Link>
            </div>
          </div>
        </div>
      )}

      {counterpart && analysis && (
        <>
          <div className="glass p-6 md:p-8 mt-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="badge badge-violet"><Sparkles size={12} /> Match comparison</p>
                <h1 className="text-2xl font-bold text-white mt-3">Side-by-side analysis</h1>
              </div>
              <div className="text-center glass px-6 py-3">
                <p className="text-3xl font-bold font-display text-gradient">{analysis.score}%</p>
                <p className="text-[11px] text-slate-400 uppercase tracking-wide">Confidence</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-5 mt-7">
              <SidePanel item={item} label={isLost ? 'Lost' : 'Found'} badgeClass={isLost ? 'badge-rose' : 'badge-cyan'} />
              <SidePanel
                item={counterpart}
                label={isLost ? 'Found' : 'Lost'}
                badgeClass={isLost ? 'badge-cyan' : 'badge-rose'}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5 mt-6">
              <div className="glass p-5">
                <h3 className="font-semibold text-emerald-300 flex items-center gap-2 text-sm">
                  <CheckCircle2 size={15} /> Matching characteristics
                </h3>
                <ul className="mt-3 space-y-2">
                  {analysis.reasons.map((r) => (
                    <li key={r} className="text-sm text-slate-300 flex gap-2">
                      <span className="text-emerald-400 mt-0.5">•</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass p-5">
                <h3 className="font-semibold text-amber-300 flex items-center gap-2 text-sm">
                  <AlertTriangle size={15} /> Potential differences
                </h3>
                <ul className="mt-3 space-y-2">
                  {analysis.differences.map((d) => (
                    <li key={d} className="text-sm text-slate-300 flex gap-2">
                      <span className="text-amber-400 mt-0.5">•</span> {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass p-5 mt-5 flex items-start gap-3 border-amber-400/20">
              <AlertTriangle size={17} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-300 leading-relaxed">
                This is an <strong>AI-generated suggestion</strong>, not a confirmed identity. Verify
                ownership with private questions before any handover, and meet in a safe, public or
                supervised location. The Recovery Assistant can guide you.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <button onClick={() => setModalOpen(true)} className="btn btn-primary">
                <Handshake size={16} /> Express interest in this match
              </button>
              <Link to="/assistant" className="btn btn-secondary">
                <ShieldCheck size={16} /> Recovery guide
              </Link>
            </div>
          </div>

          <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Express interest safely">
            <div className="space-y-4">
              <p className="text-sm text-slate-400 leading-relaxed">
                Your note and email go only to the other party. Nothing is published publicly, and
                phone numbers or addresses are never shared by the platform.
              </p>
              <div>
                <label htmlFor="mi-message" className="field-label">Your note *</label>
                <textarea
                  id="mi-message"
                  rows={3}
                  className="field resize-y"
                  placeholder="e.g. I lost a brown wallet at this cafe — could you describe what's inside?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="mi-email" className="field-label">Your contact email *</label>
                <input
                  id="mi-email"
                  type="email"
                  className="field"
                  placeholder="you@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
              {formError && <p className="error-text" role="alert">{formError}</p>}
              <div className="flex gap-3 pt-1">
                <button onClick={submitInterest} disabled={busy} className="btn btn-primary flex-1">
                  {busy ? 'Sending…' : 'Send private interest'}
                </button>
                <button onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}
