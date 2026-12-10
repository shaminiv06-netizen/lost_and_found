import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Camera,
  Eye,
  Handshake,
  Lock,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface Turn {
  question: string;
  options: string[];
  insight: string;
}

const SCRIPT: Turn[] = [
  {
    question: 'I think I found a match. What should I do first?',
    options: [
      'Compare both photos closely',
      'Message the other person right away',
      'Ask for the item back immediately',
    ],
    insight:
      'Start with the photos and the match reasons side by side. Notice small things — scratches, stickers, wear patterns. AI narrows the field, but your eyes make the final call. The comparison page shows exactly why two reports were paired.',
  },
  {
    question: 'How do I verify the person actually owns it?',
    options: [
      'Ask for a photo of their ID',
      'Ask private detail questions',
      'Just hand it over — they seem nice',
    ],
    insight:
      'Ask questions only the true owner could answer: the sticker inside the lid, the scratch near the zip, what is written on the worn-off tag. Never demand identity documents — you are not the police, and sharing ID photos is itself a privacy risk. If the answers are vague, politely stop.',
  },
  {
    question: 'Where should we do the handover?',
    options: [
      'Their address',
      'A quiet place at night',
      'A supervised public location',
    ],
    insight:
      'Choose a supervised public place: a police station front desk, a library, a cafe, a campus security office, or a "safe exchange zone" (often marked outside police stations). Many stations accept found items directly and contact the owner — the safest option of all.',
  },
  {
    question: 'Should I pay or accept a reward?',
    options: [
      'Only if it feels right, and in person',
      'Wire a deposit first',
      'Never deal with money',
    ],
    insight:
      'Be wary of anyone asking for money before a handover — advance-fee requests are the classic lost-and-found scam. If you want to offer a reward, do it in person after the item is back in your hands. Never send money to claim an item.',
  },
  {
    question: 'What if the other side stops responding?',
    options: [
      'Give the item to charity',
      'Hand it to a lost-property office',
      'Keep the item forever',
    ],
    insight:
      'If contact stalls, hand the item to an official lost-property office (police, transit authority, or venue). That keeps the chain of custody clean and protects you legally. Your report stays open either way.',
  },
];

export default function AssistantPage() {
  const [step, setStep] = useState(0);
  const [log, setLog] = useState<Array<{ q: string; a: string }>>([]);
  const [selected, setSelected] = useState<string | null>(null);

  const turn = SCRIPT[step];
  const done = step >= SCRIPT.length;

  const choose = (option: string) => {
    setSelected(option);
    window.setTimeout(() => {
      setLog((l) => [...l, { q: turn.question, a: option }]);
      setSelected(null);
      setStep((s) => s + 1);
    }, 420);
  };

  const restart = () => {
    setStep(0);
    setLog([]);
    setSelected(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center shadow-glow-cyan">
          <ShieldCheck size={19} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Recovery Assistant</h1>
          <p className="text-sm text-slate-400">
            A friendly guide to verifying ownership and recovering items safely.
          </p>
        </div>
      </div>

      <div className="glass p-5 mt-6 flex items-start gap-3 border-emerald-400/20">
        <Lock size={16} className="text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-300 leading-relaxed">
          The assistant never reveals private verification answers (like what is written inside a
          wallet). Those are shared only between the two parties, privately, once both agree.
        </p>
      </div>

      <div className="mt-8 space-y-4" aria-live="polite">
        {log.map((entry, i) => (
          <div key={i} className="glass p-5">
            <p className="text-sm font-semibold text-cyan-300 flex items-start gap-2">
              <MessageCircle size={15} className="shrink-0 mt-0.5" /> {entry.q}
            </p>
            <p className="text-xs text-slate-500 mt-2">You chose: {entry.a}</p>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              {SCRIPT[i].insight}
            </p>
          </div>
        ))}

        {!done && (
          <div className="glass p-6 border-violet-400/25">
            <p className="flex items-center gap-2 text-sm font-semibold text-violet-300">
              <Sparkles size={15} /> {turn.question}
            </p>
            <div className="grid sm:grid-cols-3 gap-2.5 mt-4">
              {turn.options.map((o) => (
                <button
                  key={o}
                  onClick={() => choose(o)}
                  disabled={selected !== null}
                  className={`btn btn-secondary !justify-start !text-left !text-[13px] !py-3 transition ${
                    selected === o ? '!border-violet-400 !bg-violet-500/15' : ''
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}

        {done && (
          <div className="glass p-7 text-center">
            <Handshake size={26} className="mx-auto text-emerald-400" />
            <h2 className="text-lg font-semibold text-white mt-3">You are ready</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
              Verify privately, meet publicly, and never exchange money in advance. That is the
              complete detective&apos;s playbook for a safe reunion.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <Link to="/matches" className="btn btn-primary">
                <Eye size={15} /> Review my matches
              </Link>
              <button onClick={restart} className="btn btn-secondary">
                <RefreshCw size={15} /> Restart guide
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Safe-handover cheat sheet */}
      <section className="mt-12" aria-label="Safe handover checklist">
        <h2 className="text-xl font-semibold text-white">The safe-handover checklist</h2>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          {[
            { icon: Camera, text: 'Photograph the item and its condition before handover.' },
            { icon: Building2, text: 'Prefer police stations, libraries or campus offices as meeting points.' },
            { icon: MessageCircle, text: 'Keep conversations inside the platform until you feel confident.' },
            { icon: ShieldCheck, text: 'Trust vague answers as a red flag — a real owner knows the details.' },
          ].map((c) => (
            <div key={c.text} className="glass p-5 flex items-start gap-3">
              <c.icon size={17} className="text-violet-300 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-300 leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
