import { Navigate, Outlet } from 'react-router-dom';
import { BackgroundOrbs, LoadingScreen } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import BottomNav from './BottomNav';

export default function UserLayout() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-night-950 relative">
      <BackgroundOrbs />
      <div className="relative z-10 max-w-lg mx-auto pb-28">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
