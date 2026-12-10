import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import type { AppNotification, Profile } from './types';

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  demo: boolean;
}

export const DEMO_CREDENTIALS = {
  email: 'detective@demo.app',
  password: 'demo-detective-2026',
};

export interface Toast {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  user: SessionUser | null;
  profile: Profile | null;
  loadingAuth: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  demoSignIn: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  pushNotification: (n: Omit<AppNotification, 'id' | 'user_id' | 'read' | 'created_at'>) => Promise<void>;
  refreshNotifications: () => Promise<void>;
  toasts: Toast[];
  pushToast: (kind: Toast['kind'], message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

let toastId = 0;

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const profileCreatedFor = useRef<string | null>(null);

  const pushToast = useCallback((kind: Toast['kind'], message: string) => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 4200);
  }, []);

  const ensureProfile = useCallback(async (u: SessionUser) => {
    if (profileCreatedFor.current === u.id) return;
    profileCreatedFor.current = u.id;
    const { data } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle();
    if (!data) {
      await supabase.from('profiles').insert({
        id: u.id,
        email: u.email,
        full_name: u.displayName,
        avatar_seed: u.email.slice(0, 2).toUpperCase(),
      });
      setProfile({
        id: u.id,
        email: u.email,
        full_name: u.displayName,
        avatar_seed: u.email.slice(0, 2).toUpperCase(),
        is_admin: false,
        notify_matches: true,
        notify_interest: true,
        notify_status: true,
      });
    } else {
      setProfile(data as Profile);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);
    if (!error && data) setNotifications(data as AppNotification[]);
  }, [user]);

  const applySession = useCallback(
    async (sessionUser: SessionUser) => {
      setUser(sessionUser);
      if (!sessionUser.demo) {
        await ensureProfile(sessionUser);
        const { data } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', sessionUser.id)
          .order('created_at', { ascending: false })
          .limit(30);
        if (data) setNotifications(data as AppNotification[]);
      }
    },
    [ensureProfile],
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoadingAuth(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      if (s?.user) {
        applySession({
          id: s.user.id,
          email: s.user.email ?? '',
          displayName: (s.user.user_metadata?.full_name as string) || s.user.email || 'Detective',
          demo: false,
        });
      }
      setLoadingAuth(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        applySession({
          id: session.user.id,
          email: session.user.email ?? '',
          displayName:
            (session.user.user_metadata?.full_name as string) || session.user.email || 'Detective',
          demo: false,
        });
      } else {
        setUser(null);
        setProfile(null);
        setNotifications([]);
      }
    });
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
      }
      await applySession({
        id: `local-${email.toLowerCase()}`,
        email,
        displayName: email.split('@')[0],
        demo: true,
      });
    },
    [applySession],
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw new Error(error.message);
        if (data.session) {
          await applySession({
            id: data.session.user.id,
            email,
            displayName: fullName,
            demo: false,
          });
          return;
        }
        throw new Error('Check your inbox to confirm the account, then sign in.');
      }
      await applySession({
        id: `local-${email.toLowerCase()}`,
        email,
        displayName: fullName,
        demo: true,
      });
    },
    [applySession],
  );

  const demoSignIn = useCallback(async () => {
    if (!isSupabaseConfigured) {
      await applySession({
        id: 'demo-guest',
        email: DEMO_CREDENTIALS.email,
        displayName: 'Demo Detective',
        demo: true,
      });
      return;
    }
    const { error } = await supabase.auth.signInWithPassword(DEMO_CREDENTIALS);
    if (error) {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: DEMO_CREDENTIALS.email,
        password: DEMO_CREDENTIALS.password,
        options: { data: { full_name: 'Demo Detective' } },
      });
      if (signUpError || !data.session) {
        throw new Error('Demo access is unavailable right now. Please sign up instead.');
      }
      await applySession({
        id: data.session.user.id,
        email: DEMO_CREDENTIALS.email,
        displayName: 'Demo Detective',
        demo: false,
      });
      return;
    }
    await applySession({
      id: 'demo-guest-session',
      email: DEMO_CREDENTIALS.email,
      displayName: 'Demo Detective',
      demo: false,
    });
  }, [applySession]);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    profileCreatedFor.current = null;
    setUser(null);
    setProfile(null);
    setNotifications([]);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      if (!user || user.demo || !isSupabaseConfigured) {
        setProfile((p) => (p ? { ...p, ...patch } : p));
        return;
      }
      const { data, error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      setProfile(data as Profile);
    },
    [user],
  );

  const pushNotification = useCallback(
    async (n: Omit<AppNotification, 'id' | 'user_id' | 'read' | 'created_at'>) => {
      if (!user) return;
      if (user.demo || !isSupabaseConfigured) {
        setNotifications((list) => [
          {
            ...n,
            id: `local-${Date.now()}`,
            user_id: user.id,
            read: false,
            created_at: new Date().toISOString(),
          },
          ...list,
        ]);
        return;
      }
      await supabase.from('notifications').insert({ ...n, user_id: user.id });
      await refreshNotifications();
    },
    [user, refreshNotifications],
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (user && !user.demo && isSupabaseConfigured) {
        await supabase.from('notifications').update({ read: true }).eq('id', id);
      }
    },
    [user],
  );

  const markAllRead = useCallback(async () => {
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    if (user && !user.demo && isSupabaseConfigured) {
      await supabase.from('notifications').update({ read: true }).eq('user_id', user.id);
    }
  }, [user]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value: AppContextValue = {
    user,
    profile,
    loadingAuth,
    signIn,
    signUp,
    demoSignIn,
    signOut,
    updateProfile,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllRead,
    pushNotification,
    refreshNotifications,
    toasts,
    pushToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
