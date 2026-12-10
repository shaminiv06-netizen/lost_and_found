import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Shield,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/matches', label: 'AI Matches', icon: Search },
  { to: '/assistant', label: 'Assistant', icon: Zap },
  { to: '/admin', label: 'Admin', icon: Shield },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut, unreadCount } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#080b18]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="Home">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-glow">
              <Search size={17} className="text-white" />
            </span>
            <span className="font-display font-bold text-[15px] text-white hidden sm:block">
              Lost <span className="text-violet-400">&amp;</span> Found
            </span>
          </Link>

          {user && (
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] font-medium transition ${
                      isActive
                        ? 'bg-violet-500/15 text-violet-200'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <l.icon size={15} />
                  {l.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to="/notifications"
                  aria-label={`Notifications (${unreadCount} unread)`}
                  className="relative p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 min-w-[18px] px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setUserMenu((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={userMenu}
                    className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500/40 to-cyan-500/30 border border-white/15 text-xs font-bold text-white flex items-center justify-center hover:border-violet-400/50 transition"
                  >
                    {user.displayName.slice(0, 2).toUpperCase()}
                  </button>
                  {userMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setUserMenu(false)} />
                      <div
                        role="menu"
                        className="absolute right-0 mt-2 w-52 glass p-1.5 z-50 shadow-card"
                        style={{ background: '#0d1122' }}
                      >
                        <div className="px-3 py-2 border-b border-white/5 mb-1">
                          <p className="text-sm font-semibold text-white truncate">{user.displayName}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                        <Link
                          to="/profile"
                          role="menuitem"
                          onClick={() => setUserMenu(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/5 hover:text-white transition"
                        >
                          <User size={15} /> Profile &amp; settings
                        </Link>
                        <button
                          role="menuitem"
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-rose-500/10 transition"
                        >
                          <LogOut size={15} /> Sign out
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <button
                  className="md:hidden p-2.5 rounded-xl text-slate-300 hover:bg-white/5"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Toggle navigation menu"
                  aria-expanded={menuOpen}
                >
                  {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn btn-secondary !py-2 !px-4 text-[13px]">
                  Sign in
                </Link>
                <Link to="/signup" className="btn btn-primary !py-2 !px-4 text-[13px] hidden sm:inline-flex">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>

        {user && menuOpen && (
          <nav aria-label="Mobile navigation" className="md:hidden border-t border-white/5 px-6 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive ? 'bg-violet-500/15 text-violet-200' : 'text-slate-300 hover:bg-white/5'
                  }`
                }
              >
                <l.icon size={16} /> {l.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/5 mt-16">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Search size={14} className="text-violet-400" />
            <span>The Lost &amp; Found Detective</span>
          </div>
          <p className="text-xs text-slate-600 text-center">
            Lost something? Let AI find it. Matches are suggestions, not confirmations.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <Link to="/assistant" className="hover:text-slate-300 transition">
              Recovery guide
            </Link>
            <Link to="/signup" className="hover:text-slate-300 transition">
              Get started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
