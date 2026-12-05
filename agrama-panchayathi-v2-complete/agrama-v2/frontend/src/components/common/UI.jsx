// Shared reusable components

export function StatusPill({ status }) {
  const map = {
    'Pending': 'pill-pending', 'Acknowledged': 'pill-acknowledged',
    'In Progress': 'pill-progress', 'Resolved': 'pill-resolved',
    'Rejected': 'pill-rejected', 'Closed': 'pill-pending'
  };
  const icons = {
    'Pending': 'clock', 'Acknowledged': 'eye', 'In Progress': 'cog',
    'Resolved': 'check-circle', 'Rejected': 'times-circle', 'Closed': 'lock'
  };
  return (
    <span className={map[status] || 'pill bg-white/10 text-white border-white/10'}>
      <i className={`fas fa-${icons[status] || 'circle'} text-[10px]`} />
      {status}
    </span>
  );
}

export function CategoryIcon({ category, size = 'md' }) {
  const map = {
    Water: { icon: 'tint', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    Electricity: { icon: 'bolt', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
    Roads: { icon: 'road', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
    Health: { icon: 'heart-pulse', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
    Agriculture: { icon: 'seedling', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
    Sanitation: { icon: 'trash', color: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/20' },
    Education: { icon: 'graduation-cap', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    Other: { icon: 'ellipsis-h', color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/20' },
  };
  const c = map[category] || map.Other;
  const sizeMap = { sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-base', lg: 'w-12 h-12 text-xl', xl: 'w-16 h-16 text-2xl' };
  return (
    <div className={`${sizeMap[size]} rounded-xl border flex items-center justify-center flex-shrink-0 ${c.bg}`}>
      <i className={`fas fa-${c.icon} ${c.color}`} />
    </div>
  );
}

export function Spinner({ size = 'md' }) {
  const s = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return <div className={`${s[size]} border-2 border-agrama-400 border-t-transparent rounded-full animate-spin`} />;
}

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-night-950 flex flex-col items-center justify-center z-[200]">
      <div className="w-16 h-16 rounded-2xl bg-agrama-500 flex items-center justify-center mb-4 animate-float shadow-glow">
        <i className="fas fa-landmark text-white text-2xl" />
      </div>
      <div className="flex gap-1.5">
        {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-agrama-400 animate-bounce-dot" style={{ animationDelay: `${i * 0.16}s` }} />)}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
        <i className={`fas fa-${icon} text-2xl text-slate-500`} />
      </div>
      <h3 className="font-semibold text-white mb-1">{title}</h3>
      {subtitle && <p className="text-slate-400 text-sm mb-4">{subtitle}</p>}
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, back, action }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {back && (
          <button onClick={back} className="btn-icon text-slate-400 hover:text-white">
            <i className="fas fa-arrow-left" />
          </button>
        )}
        <div>
          <h1 className="section-title">{title}</h1>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon, label, value, color = 'agrama', trend }) {
  const colors = {
    agrama: 'bg-agrama-500/10 border-agrama-500/20 text-agrama-400',
    yellow: 'bg-earth-400/10 border-earth-400/20 text-earth-400',
    green: 'bg-forest-500/10 border-forest-500/20 text-forest-400',
    red: 'bg-red-500/10 border-red-500/20 text-red-400',
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
  };
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        <i className={`fas fa-${icon} text-xl`} />
      </div>
      <div>
        <p className="text-2xl font-bold font-display text-white">{value ?? '—'}</p>
        <p className="text-xs text-slate-400 font-medium">{label}</p>
        {trend !== undefined && (
          <p className={`text-xs mt-0.5 ${trend >= 0 ? 'text-forest-400' : 'text-red-400'}`}>
            <i className={`fas fa-arrow-${trend >= 0 ? 'up' : 'down'} mr-1`} />{Math.abs(trend)}% this week
          </p>
        )}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center px-0 md:px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full md:max-w-lg bg-night-800 border border-white/10 rounded-t-3xl md:rounded-2xl p-6 shadow-float animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-white text-lg font-display">{title}</h2>
          <button onClick={onClose} className="btn-icon text-slate-400 hover:text-white">
            <i className="fas fa-times" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function BackgroundOrbs() {
  return (
    <>
      <div className="orb w-96 h-96 bg-agrama-600/10 top-0 -left-32" style={{ animationDelay: '0s' }} />
      <div className="orb w-72 h-72 bg-purple-600/8 top-1/3 right-0" style={{ animationDelay: '3s' }} />
      <div className="orb w-64 h-64 bg-forest-600/8 bottom-0 left-1/3" style={{ animationDelay: '6s' }} />
    </>
  );
}
