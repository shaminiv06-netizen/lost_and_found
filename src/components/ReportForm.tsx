import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ImagePlus, Loader2, ShieldCheck, X } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { createItem } from '@/lib/data';
import { fileToResizedDataUrl } from '@/lib/image';
import { CATEGORIES, CITIES, type ItemType } from '@/lib/types';

interface ReportFormProps {
  type: ItemType;
}

export default function ReportForm({ type }: ReportFormProps) {
  const { user, pushToast, pushNotification } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [features, setFeatures] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [readingImage, setReadingImage] = useState(false);

  const isLost = type === 'lost';

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setReadingImage(true);
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      setImage(dataUrl);
      setErrors((e) => ({ ...e, image: '' }));
    } catch (err) {
      setErrors((e) => ({ ...e, image: err instanceof Error ? err.message : 'Image failed.' }));
    } finally {
      setReadingImage(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 3) next.name = 'Give the item a clear name (3+ characters).';
    if (!category) next.category = 'Pick the closest category.';
    if (description.trim().length < 15)
      next.description = 'A short description (15+ characters) helps the AI match.';
    if (!date) next.date = isLost ? 'When did you last see it?' : 'When was it found?';
    if (location.trim().length < 3) next.location = 'Where approximately? Even a street helps.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const created = await createItem({
        type,
        name: name.trim(),
        category,
        description: description.trim(),
        image_url: image,
        last_seen_date: date,
        location: location.trim(),
        features: isLost ? features.trim() || null : null,
      });
      pushToast('success', isLost ? 'Lost item reported. The scan begins!' : 'Found item reported. Thank you!');
      pushNotification({
        type: 'status',
        title: isLost ? 'Lost report created' : 'Found report created',
        body: `"${created.name}" is now live. The matching engine will compare it against other reports.`,
        link: '/matches',
      });
      navigate('/dashboard');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not save the report.');
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-white">Sign in to file a report</h1>
        <p className="text-slate-400 mt-2 text-sm">
          Reports are tied to your account so we can introduce you safely when a match appears.
        </p>
        <div className="flex gap-3 justify-center mt-6">
          <Link to="/login" className="btn btn-secondary">Sign in</Link>
          <Link to="/signup" className="btn btn-primary">Create account</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <p className={`badge ${isLost ? 'badge-rose' : 'badge-cyan'}`}>
        {isLost ? 'Lost item report' : 'Found item report'}
      </p>
      <h1 className="text-3xl font-bold text-white mt-4">
        {isLost ? 'Tell us what disappeared' : 'Thank you for picking it up'}
      </h1>
      <p className="text-slate-400 mt-2 text-sm leading-relaxed">
        {isLost
          ? 'The more detail you give, the sharper the AI’s instincts become. Distinctive features stay private and are only used for verification.'
          : 'Describe what you found. Never list wallet contents, card details or other sensitive specifics — verification questions handle that privately.'}
      </p>

      <form onSubmit={submit} className="glass p-6 md:p-8 mt-8 space-y-5" noValidate>
        <div>
          <label htmlFor="rf-name" className="field-label">Item name *</label>
          <input
            id="rf-name"
            className={`field ${errors.name ? 'field-error' : ''}`}
            placeholder={isLost ? 'e.g. Brown leather wallet' : 'e.g. Wallet found near fountain'}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && <p className="error-text">{errors.name}</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="rf-category" className="field-label">Category *</label>
            <select
              id="rf-category"
              className={`field ${errors.category ? 'field-error' : ''}`}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && <p className="error-text">{errors.category}</p>}
          </div>
          <div>
            <label htmlFor="rf-date" className="field-label">
              {isLost ? 'Last seen date *' : 'Date found *'}
            </label>
            <input
              id="rf-date"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              className={`field ${errors.date ? 'field-error' : ''}`}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && <p className="error-text">{errors.date}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="rf-location" className="field-label">Approximate location *</label>
          <input
            id="rf-location"
            list="rf-cities"
            className={`field ${errors.location ? 'field-error' : ''}`}
            placeholder="Street, district or landmark"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <datalist id="rf-cities">
            {CITIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {errors.location && <p className="error-text">{errors.location}</p>}
        </div>

        <div>
          <label htmlFor="rf-desc" className="field-label">Description *</label>
          <textarea
            id="rf-desc"
            rows={4}
            className={`field resize-y ${errors.description ? 'field-error' : ''}`}
            placeholder="Color, size, material, condition, anything memorable…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {errors.description && <p className="error-text">{errors.description}</p>}
        </div>

        {isLost && (
          <div>
            <label htmlFor="rf-features" className="field-label">
              Distinctive features <span className="text-slate-500 font-normal">(kept private)</span>
            </label>
            <input
              id="rf-features"
              className="field"
              placeholder="e.g. initials inside, a sticker, a scratch…"
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
            />
            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-emerald-400" />
              Used only to verify ownership — never shown publicly.
            </p>
          </div>
        )}

        <div>
          <span className="field-label">Photo of the item</span>
          {image ? (
            <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-[16/9]">
              <img src={image} alt="Preview of the item" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImage(null)}
                aria-label="Remove image"
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 transition"
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="rf-image"
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-8 cursor-pointer hover:border-violet-400/50 hover:bg-violet-500/5 transition text-slate-400"
            >
              {readingImage ? (
                <Loader2 size={22} className="animate-spin text-violet-300" />
              ) : (
                <ImagePlus size={22} className="text-violet-300" />
              )}
              <span className="text-sm">
                {readingImage ? 'Processing image…' : 'Click to upload a photo (optional but powerful)'}
              </span>
              <input
                id="rf-image"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
          )}
          {errors.image && <p className="error-text">{errors.image}</p>}
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={busy} className="btn btn-primary flex-1">
            {busy ? 'Filing report…' : isLost ? 'File lost report' : 'File found report'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
