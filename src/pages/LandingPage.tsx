import { Link } from 'react-router-dom';
import { ArrowRight, PackageOpen, ScanSearch, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import HowItWorks from '@/components/HowItWorks';

export default function LandingPage() {
  const { user } = useApp();

  const stats = [
    { label: 'Items reported', value: '1,200+' },
    { label: 'Possible matches found', value: '340+' },
    { label: 'Items back with owners', value: '180+' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative max-w-6xl mx-auto px-6 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <div className="animate-fade-up">
            <p className="badge badge-violet">
              <Sparkles size={12} /> AI-powered recovery
            </p>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white mt-5 leading-[1.1]">
              Lost it? <span className="text-gradient">Let&apos;s find it.</span>
            </h1>
            <p className="text-slate-400 mt-5 text-lg leading-relaxed max-w-lg">
              The Lost &amp; Found Detective studies photos and descriptions of lost and found
              items, then introduces the two sides of every story — safely and privately.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to={user ? '/report/lost' : '/signup'} className="btn btn-primary !px-6 !py-3">
                <PackageOpen size={17} /> Report Lost Item
              </Link>
              <Link to={user ? '/report/found' : '/signup'} className="btn btn-secondary !px-6 !py-3">
                <ScanSearch size={17} /> Report Found Item
              </Link>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-5">
              <ShieldCheck size={13} className="text-emerald-400" />
              Private by design — contact details are never published.
            </p>
          </div>

          {/* Animated visual */}
          <div className="relative h-[380px] hidden lg:block animate-fade-up" aria-hidden="true">
            <div className="absolute left-0 top-10 w-56 glass p-4 animate-float" style={{ animationDelay: '0s' }}>
              <div className="rounded-lg overflow-hidden bg-night-700 aspect-[16/10]">
                <img
                  src="https://images.pexels.com/photos/915917/pexels-photo-915917.jpeg?auto=compress&cs=tinysrgb&h=400&w=640"
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="badge badge-rose mt-3">Lost · Wallet</span>
            </div>
            <div
              className="absolute right-0 top-24 w-56 glass p-4 animate-float"
              style={{ animationDelay: '1.4s' }}
            >
              <div className="rounded-lg overflow-hidden bg-night-700 aspect-[16/10]">
                <img
                  src="https://images.pexels.com/photos/4452393/pexels-photo-4452393.jpeg?auto=compress&cs=tinysrgb&h=400&w=640"
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="badge badge-cyan mt-3">Found · Wallet</span>
            </div>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40">
              <span className="absolute inset-0 rounded-full bg-violet-500/20 blur-2xl animate-pulse-dot" />
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-violet-400/40" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-glow">
                  <Sparkles size={26} className="text-white" />
                </span>
              </span>
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass px-5 py-3 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
              <span className="text-xs text-slate-300">
                Matching engine active — <span className="text-gradient font-semibold">94% confidence</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Platform statistics" className="max-w-6xl mx-auto px-6 pb-8">
        <div className="glass p-8 grid sm:grid-cols-3 gap-8 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-4xl font-extrabold font-display text-gradient">{s.value}</p>
              <p className="text-sm text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-[11px] text-slate-600 mt-3">
          Illustrative platform totals shown for demonstration purposes.
        </p>
      </section>

      <HowItWorks />

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="glass relative overflow-hidden p-10 md:p-14 text-center">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-violet-500/15 blur-[100px] rounded-full pointer-events-none" />
          <h2 className="text-3xl md:text-4xl font-bold text-white relative">
            Someone may have already found it
          </h2>
          <p className="text-slate-400 mt-3 max-w-xl mx-auto relative">
            Every found item reported here is a chance to make someone&apos;s week. Post a report in
            under two minutes and let the detective take the case.
          </p>
          <Link
            to={user ? '/report/lost' : '/signup'}
            className="btn btn-primary !px-7 !py-3 mt-7 relative"
          >
            Start a case <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
