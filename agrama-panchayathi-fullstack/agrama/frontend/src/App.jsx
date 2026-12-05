import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import LoginSelection from './pages/LoginSelection';
import RegisterPage from './pages/RegisterPage';
import ReportPage from './pages/ReportPage';
import TrackPage from './pages/TrackPage';
import VillageDashboard from './pages/VillageDashboard';
import VillageLogin from './pages/VillageLogin';

function ProtectedAdmin({ children }) {
const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><i className="fas fa-spinner fa-spin text-4xl text-blue-400" /></div>;
return user?.role?.startsWith('superadmin') || user?.role?.startsWith('admin') ? children : <Navigate to="/admin/login" replace />;
}

function ProtectedVillage({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><i className="fas fa-spinner fa-spin text-4xl text-emerald-400" /></div>;
  return user?.role?.startsWith('village') ? children : <Navigate to="/village/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gov-dark">
          <Navbar />
          <main>
            <Routes>
<Route path="/" element={<LoginSelection />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/village/login" element={<VillageLogin />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/track" element={<TrackPage />} />
              <Route path="/admin/*" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
              <Route path="/village/*" element={<ProtectedVillage><VillageDashboard /></ProtectedVillage>} />
            </Routes>
          </main>
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontFamily: 'Sora, sans-serif', fontSize: '14px' },
            success: { iconTheme: { primary: '#34d399', secondary: '#1e293b' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#1e293b' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
