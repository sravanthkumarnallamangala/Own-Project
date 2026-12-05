import { useLocation, useNavigate } from 'react-router-dom';

const tabs = [
  { path: '/dashboard', icon: 'house', label: 'Home' },
  { path: '/report', icon: 'circle-plus', label: 'Report' },
  { path: '/my-issues', icon: 'list-check', label: 'My Issues' },
  { path: '/map', icon: 'map-location-dot', label: 'Map' },
  { path: '/more', icon: 'grid-2', label: 'More' },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const nav = useNavigate();

  return (
    <nav className="bottom-nav">
      <div className="flex justify-around items-center py-1">
        {tabs.map(t => {
          const active = pathname === t.path || (t.path !== '/dashboard' && pathname.startsWith(t.path));
          return (
            <button key={t.path} onClick={() => nav(t.path)}
              className={`nav-item flex-1 ${active ? 'active' : ''}`}>
              {t.path === '/report' ? (
                <span className="w-12 h-12 -mt-6 rounded-2xl bg-agrama-500 shadow-glow flex items-center justify-center text-white text-xl transition-transform active:scale-90">
                  <i className={`fas fa-${t.icon}`} />
                </span>
              ) : (
                <i className={`fas fa-${t.icon} text-xl`} />
              )}
              <span className={`text-[10px] font-medium ${t.path === '/report' ? 'mt-1 text-agrama-400' : ''}`}>{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
