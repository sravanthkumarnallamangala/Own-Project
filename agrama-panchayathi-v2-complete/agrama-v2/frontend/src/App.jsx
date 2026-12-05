import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './ErrorBoundary';

// Layouts
import AdminLayout from './components/layout/AdminLayout';
import UserLayout from './components/layout/UserLayout';

// Public pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import LandingPage from './pages/user/LandingPage';
import LoginPage from './pages/user/LoginPage';
import RegisterPage from './pages/user/RegisterPage';

// User pages
import DashboardPage from './pages/user/DashboardPage';
import MapPage from './pages/user/MapPage';
import { AlertsPage, FeedbackPage, ForumPage, InfoPage, MorePage, ServicesPage, VolunteerPage } from './pages/user/MorePages';
import MyIssuesPage from './pages/user/MyIssuesPage';
import ReportPage from './pages/user/ReportPage';

// Admin pages
import AdminChartsPage from './pages/admin/AdminChartsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminIssuesPage from './pages/admin/AdminIssuesPage';
import { AdminAlertsPage, AdminReportsPage, AdminResourcesPage, AdminUsersPage, AdminVolunteersPage } from './pages/admin/AdminOtherPages';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />

            {/* User (protected) */}
            <Route element={<UserLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/my-issues" element={<MyIssuesPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/more" element={<MorePage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/forum" element={<ForumPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/volunteer" element={<VolunteerPage />} />
              <Route path="/info" element={<InfoPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
            </Route>

            {/* Admin (protected) */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="issues" element={<AdminIssuesPage />} />
              <Route path="charts" element={<AdminChartsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="volunteers" element={<AdminVolunteersPage />} />
              <Route path="alerts" element={<AdminAlertsPage />} />
              <Route path="resources" element={<AdminResourcesPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#1e293b',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '14px',
                fontFamily: '"DM Sans", sans-serif',
                fontSize: '14px',
                fontWeight: '500',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                maxWidth: '360px',
              },
              success: { iconTheme: { primary: '#4ade80', secondary: '#1e293b' } },
              error: { iconTheme: { primary: '#f87171', secondary: '#1e293b' } },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
