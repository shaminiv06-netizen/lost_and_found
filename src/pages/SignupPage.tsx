import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Search, User as UserIcon } from 'lucide-react';
import { useApp } from '@/lib/app-context';

export default function SignupPage() {
  const { signUp, demoSignIn, pushToast } = useApp();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) return setError('Please tell us your name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Your password needs at least 8 characters.');

    setBusy(true);
    try {
      await signUp(email.trim(), password, fullName.trim());
      pushToast('success', 'Account created. Welcome aboard!');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const demo = async () => {
    setError(null);
    setBusy(true);
    try {
      await demoSignIn();
      pushToast('success', 'Signed in to the demo workspace.');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo access failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="glass p-8 animate-fade-up">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-glow">
          <Search size={20} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white mt-5">Create your account</h1>
        <p className="text-sm text-slate-400 mt-1">Join and let the detective work for you.</p>

        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="signup-name" className="field-label">Full name</label>
            <div className="relative">
              <UserIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                className="field !pl-10"
                placeholder="Alex Carter"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label htmlFor="signup-email" className="field-label">Email</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                className="field !pl-10"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label htmlFor="signup-password" className="field-label">Password</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                className="field !pl-10"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <p className="text-xs text-slate-500 mt-1.5">Use 8 or more characters.</p>
          </div>

          {error && <p className="error-text" role="alert">{error}</p>}

          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-slate-500">or</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <button onClick={demo} disabled={busy} className="btn btn-secondary w-full">
          Explore with demo access
        </button>

        <p className="text-sm text-slate-400 text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-violet-300 hover:text-violet-200 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
