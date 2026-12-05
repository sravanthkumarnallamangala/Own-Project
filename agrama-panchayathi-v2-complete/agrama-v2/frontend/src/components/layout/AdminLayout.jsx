import { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingScreen } from '../common/UI.jsx';

const adminNav = [
  { path: '/admin/dashboard', icon: 'gauge-high', label: 'Dashboard' },
  { path: '/admin/issues', icon: 'triangle-exclamation', label: 'Issues' },
  { path: '/admin/charts', icon: 'chart-bar', label: 'Analytics' },
  { path: '/admin/users', icon: 'users', label: 'Users' },
  { path: '/admin/volunteers', icon: 'hands-helping', label: 'Volunteers' },
  { path: '/admin/resources', icon: 'building-columns', label: 'Resources' },
  { path: '/admin/alerts', icon: 'bell', label: 'Alerts' },
  { path: '/admin/reports', icon: 'file-export', label: 'Reports' },
];

export default function AdminLayout() {
  const { admin, loading, logout } = useAuth();
  const nav = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  if (loading) return <LoadingScreen />;
  if (!admin) return <Navigate to="/admin-login" replace />;

  const SidebarContent = () => (
    <>
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-agrama-500 flex items-center justify-center shadow-glow-sm flex-shrink-0">
            <i className="fas fa-shield-halved text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-white text-sm truncate font-display">{admin.name}</p>
            <p className="text-xs text-agrama-400 truncate">{admin.panchayathArea}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {adminNav.map(item => (
          <NavLink key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
              ${isActive ? 'bg-agrama-500/15 text-agrama-400 border border-agrama-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
            <i className={`fas fa-${item.icon} w-4`} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-white/5">
        <button onClick={() => { logout(); nav('/admin-login'); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all">
          <i className="fas fa-sign-out-alt w-4" /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-night-950 flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-night-900 border-r border-white/5 fixed top-0 left-0 h-full z-40">
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <i className="fas fa-landmark text-agrama-400" />
          <span className="font-bold text-white text-sm font-display">Agrama Admin</span>
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-night-900 border-r border-white/5 flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-night-900/90 backdrop-blur border-b border-white/5 flex items-center justify-between px-4 py-3">
        <button onClick={() => setMobileOpen(true)} className="text-slate-400 hover:text-white">
          <i className="fas fa-bars text-xl" />
        </button>
        <span className="font-bold text-white text-sm font-display">Agrama Admin</span>
        <div className="w-8 h-8 rounded-lg bg-agrama-500/20 flex items-center justify-center">
          <i className="fas fa-shield-halved text-agrama-400 text-sm" />
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 md:ml-60 min-h-screen pt-16 md:pt-0">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
