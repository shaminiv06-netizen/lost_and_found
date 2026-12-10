import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from '@/lib/app-context';
import ScrollAndTitle from '@/components/ScrollAndTitle';
import Layout from '@/components/Layout';
import Toasts from '@/components/Toasts';
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import DashboardPage from '@/pages/DashboardPage';
import ReportLostPage from '@/pages/ReportLostPage';
import ReportFoundPage from '@/pages/ReportFoundPage';
import MatchesPage from '@/pages/MatchesPage';
import ItemDetailPage from '@/pages/ItemDetailPage';
import AssistantPage from '@/pages/AssistantPage';
import NotificationsPage from '@/pages/NotificationsPage';
import AdminPage from '@/pages/AdminPage';
import ProfilePage from '@/pages/ProfilePage';
import NotFoundPage from '@/pages/NotFoundPage';

function FullscreenLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-violet-400/30 border-t-violet-400 animate-spin" />
    </div>
  );
}

function AppRoutes() {
  const { loadingAuth } = useApp();
  if (loadingAuth) return <FullscreenLoader />;
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/report/lost" element={<ReportLostPage />} />
      <Route path="/report/found" element={<ReportFoundPage />} />
      <Route path="/matches" element={<MatchesPage />} />
      <Route path="/items/:id" element={<ItemDetailPage />} />
      <Route path="/assistant" element={<AssistantPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="aurora" aria-hidden="true" />
        <ScrollAndTitle />
        <Layout>
          <AppRoutes />
        </Layout>
        <Toasts />
      </AppProvider>
    </BrowserRouter>
  );
}
