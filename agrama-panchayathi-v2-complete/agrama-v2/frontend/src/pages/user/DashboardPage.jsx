import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CategoryIcon, StatusPill } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { getMyIssues, getPublicAlerts } from '../../services/api';

const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [recent, setRecent] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getMyIssues({ limit: 3 }),
getPublicAlerts(user?.villageName || '')
    ]).then(([issRes, alertRes]) => {
      setRecent(issRes.data.issues || []);
      setAlerts(alertRes.data.alerts || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const quickActions = [
    { icon: 'circle-plus', label: 'Report Issue', path: '/report', color: 'bg-agrama-500', textColor: 'text-white' },
    { icon: 'list-check', label: 'My Issues', path: '/my-issues', color: 'bg-white/5', textColor: 'text-slate-300' },
    { icon: 'map-location-dot', label: 'View Map', path: '/map', color: 'bg-white/5', textColor: 'text-slate-300' },
    { icon: 'bell', label: 'Alerts', path: '/alerts', color: 'bg-white/5', textColor: 'text-slate-300' },
    { icon: 'comments', label: 'Forum', path: '/forum', color: 'bg-white/5', textColor: 'text-slate-300' },
    { icon: 'building-columns', label: 'Services', path: '/services', color: 'bg-white/5', textColor: 'text-slate-300' },
    { icon: 'hands-helping', label: 'Volunteer', path: '/volunteer', color: 'bg-white/5', textColor: 'text-slate-300' },
    { icon: 'star', label: 'Feedback', path: '/feedback', color: 'bg-white/5', textColor: 'text-slate-300' },
  ];

  return (
    <div className="px-4 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-slate-400 text-sm">{greet()},</p>
{user.name ? user.name.split(' ')[0] : 'User'} 👋
          <p className="text-xs text-agrama-400 flex items-center gap-1 mt-0.5">
            <i className="fas fa-map-pin" />{user.villageName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => nav('/alerts')} className="btn-icon relative">
            <i className="fas fa-bell text-slate-400" />
            {alerts.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] flex items-center justify-center text-white font-bold">{alerts.length}</span>}
          </button>
          <button onClick={() => nav('/profile')} className="w-10 h-10 rounded-xl bg-agrama-500/20 border border-agrama-500/30 flex items-center justify-center text-agrama-400 font-bold text-sm">
            {user.name[0].toUpperCase()}
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { val: user.stats?.totalReported || 0, label: 'Reported', icon: 'file-lines', color: 'text-agrama-400' },
          { val: user.stats?.totalPending || 0, label: 'Pending', icon: 'clock', color: 'text-earth-400' },
          { val: user.stats?.totalResolved || 0, label: 'Resolved', icon: 'check-circle', color: 'text-forest-400' },
        ].map(s => (
          <div key={s.label} className="card-sm text-center">
            <i className={`fas fa-${s.icon} ${s.color} text-lg mb-1`} />
            <p className={`text-xl font-bold font-display ${s.color}`}>{s.val}</p>
            <p className="text-[10px] text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Emergency alert banner */}
      {alerts.some(a => a.type === 'emergency') && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
          <i className="fas fa-triangle-exclamation text-red-400 mt-0.5 animate-pulse" />
          <div>
            <p className="text-red-400 font-semibold text-sm">{alerts.find(a => a.type === 'emergency')?.title}</p>
            <p className="text-red-300/70 text-xs mt-0.5">{alerts.find(a => a.type === 'emergency')?.message}</p>
          </div>
        </div>
      )}

      {/* Quick actions grid */}
      <div className="mb-6">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-3">
          {quickActions.map(a => (
            <button key={a.path} onClick={() => nav(a.path)}
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl ${a.color} border border-white/5 active:scale-95 transition-all`}>
              <i className={`fas fa-${a.icon} text-xl ${a.textColor}`} />
              <span className={`text-[10px] font-medium ${a.textColor} text-center leading-tight`}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Issues */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Recent Issues</h2>
          <button onClick={() => nav('/my-issues')} className="text-agrama-400 text-xs font-medium">View all</button>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1,2].map(i => <div key={i} className="skeleton h-20 w-full" />)}
          </div>
        ) : recent.length === 0 ? (
          <div className="card text-center py-8">
            <i className="fas fa-inbox text-3xl text-slate-600 mb-2" />
            <p className="text-slate-400 text-sm">No issues reported yet</p>
            <button onClick={() => nav('/report')} className="btn-primary mt-3 text-sm py-2 px-4">
              <i className="fas fa-plus" />Report your first issue
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map(issue => (
              <div key={issue._id} onClick={() => nav('/my-issues')}
                className="card-sm flex items-center gap-3 active:scale-[0.98] transition-transform cursor-pointer">
                <CategoryIcon category={issue.category} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{issue.title}</p>
                  <p className="text-slate-500 text-xs font-mono">{issue.trackingId}</p>
                </div>
                <StatusPill status={issue.status} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent alerts */}
      {alerts.filter(a => a.type !== 'emergency').length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Latest Alerts</h2>
          <div className="space-y-2">
            {alerts.slice(0, 2).map(a => (
              <div key={a._id} className="card-sm flex items-start gap-3">
                <i className={`fas fa-${a.type === 'warning' ? 'triangle-exclamation text-earth-400' : 'bell text-agrama-400'} mt-0.5`} />
                <div>
                  <p className="text-white text-sm font-medium">{a.title}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{a.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
