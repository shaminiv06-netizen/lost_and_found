import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const TITLES: Record<string, string> = {
  '/': 'The Lost & Found Detective',
  '/login': 'Sign in — Lost & Found Detective',
  '/signup': 'Create account — Lost & Found Detective',
  '/dashboard': 'Dashboard — Lost & Found Detective',
  '/report/lost': 'Report Lost Item — Lost & Found Detective',
  '/report/found': 'Report Found Item — Lost & Found Detective',
  '/matches': 'AI Matches — Lost & Found Detective',
  '/assistant': 'Recovery Assistant — Lost & Found Detective',
  '/notifications': 'Notifications — Lost & Found Detective',
  '/admin': 'Admin — Lost & Found Detective',
  '/profile': 'Profile & Settings — Lost & Found Detective',
};

export default function ScrollAndTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = TITLES[pathname] ?? 'Lost & Found Detective';
  }, [pathname]);
  return null;
}
