import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary   from './components/common/ErrorBoundary';
import LoginPage       from './pages/LoginPage';
import RegisterPage    from './pages/RegisterPage';
import DashboardPage   from './pages/DashboardPage';
import ReportPage      from './pages/ReportPage';
import ReportsListPage from './pages/ReportsListPage';
import WaterQualityPage from './pages/WaterQualityPage';
import GamePage        from './pages/GamePage';
import QuizPage        from './pages/QuizPage';
import LeaderboardPage from './pages/LeaderboardPage';
import MissionsPage    from './pages/MissionsPage';
import RewardsPage     from './pages/RewardsPage';
import AlertsPage      from './pages/AlertsPage';
import MapPage         from './pages/MapPage';
import NotFoundPage    from './pages/NotFoundPage';
import Navbar          from './components/common/Navbar';
import Sidebar         from './components/common/Sidebar';

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function Layout({ children }) {
  const { user } = useAuth();
  if (!user) return children;
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col" style={{ marginLeft: '256px' }}>
        <Navbar />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard"     element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/report"        element={<PrivateRoute roles={['COMMUNITY_MEMBER','ADMIN']}><ReportPage /></PrivateRoute>} />
        <Route path="/reports"       element={<PrivateRoute roles={['ADMIN','DOCTOR']}><ReportsListPage /></PrivateRoute>} />
        <Route path="/water-quality" element={<PrivateRoute><WaterQualityPage /></PrivateRoute>} />
        <Route path="/map"           element={<PrivateRoute roles={['ADMIN','DOCTOR']}><MapPage /></PrivateRoute>} />
        <Route path="/alerts"        element={<PrivateRoute roles={['ADMIN','DOCTOR']}><AlertsPage /></PrivateRoute>} />
        <Route path="/game"          element={<PrivateRoute roles={['COMMUNITY_MEMBER','ADMIN']}><GamePage /></PrivateRoute>} />
        <Route path="/quiz"          element={<PrivateRoute roles={['COMMUNITY_MEMBER','ADMIN']}><QuizPage /></PrivateRoute>} />
        <Route path="/leaderboard"   element={<PrivateRoute><LeaderboardPage /></PrivateRoute>} />
        <Route path="/missions"      element={<PrivateRoute roles={['COMMUNITY_MEMBER','ADMIN']}><MissionsPage /></PrivateRoute>} />
        <Route path="/rewards"       element={<PrivateRoute roles={['COMMUNITY_MEMBER','ADMIN']}><RewardsPage /></PrivateRoute>} />
        <Route path="*"              element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ duration: 3000, style: { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '13px' } }} />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
