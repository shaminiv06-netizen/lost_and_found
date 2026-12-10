import { BadgeCheck, Search, Send, Sparkles, TrendingUp, ShieldCheck } from 'lucide-react';

const STEPS = [
  {
    icon: Send,
    title: 'Report your item',
    text: 'Tell us what you lost or found, where, and when. Add a photo — our AI studies every detail you share.',
  },
  {
    icon: Search,
    title: 'AI scans every report',
    text: 'Our matching engine compares images, descriptions, locations and dates across all reports, day and night.',
  },
  {
    icon: BadgeCheck,
    title: 'Verify and reunite',
    text: 'Get matched, confirm ownership privately, and arrange a safe handover through our guided workflow.',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI-powered matching',
    text: 'Image and description analysis pairs lost reports with found reports and explains every match in plain language.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy-first recovery',
    text: 'Your contact details and verification answers stay private. Handovers happen through a safe, guided workflow.',
  },
  {
    icon: TrendingUp,
    title: 'Confidence scoring',
    text: 'Every match carries a transparent confidence score, so you always know when something is a strong signal versus a guess.',
  },
];

export default function HowItWorks() {
  return (
    <>
      <section id="how-it-works" aria-label="How it works" className="max-w-6xl mx-auto px-6 py-20">
        <p className="badge badge-cyan mx-auto">Simple process</p>
        <h2 className="text-3xl md:text-4xl font-bold text-center mt-4 text-white">
          Three steps to reunion
        </h2>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {STEPS.map((s, i) => (
            <div key={s.title} className="glass glass-hover p-7 relative overflow-hidden">
              <span className="absolute top-4 right-6 text-6xl font-bold font-display text-white/5 select-none">
                {i + 1}
              </span>
              <div className="w-11 h-11 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300">
                <s.icon size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mt-5">{s.title}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Features" className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-white">
          Built like a <span className="text-gradient">real detective</span>
        </h2>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass glass-hover p-7">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <f.icon size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mt-5">{f.title}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
