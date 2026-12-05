import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackgroundOrbs } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';

export default function LandingPage() {
  const nav = useNavigate();
  const { user, admin } = useAuth();

  useEffect(() => {
    if (user) nav('/dashboard', { replace: true });
    if (admin) nav('/admin/dashboard', { replace: true });
  }, [user, admin]);

  return (
    <div className="min-h-screen bg-night-950 relative overflow-hidden flex flex-col">
      <BackgroundOrbs />

      {/* Nav */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-6 pb-2 max-w-lg mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-agrama-500 flex items-center justify-center shadow-glow-sm">
            <i className="fas fa-landmark text-white text-sm" />
          </div>
          <span className="font-bold text-white font-display text-sm">Agrama</span>
        </div>
        <button onClick={() => nav('/admin-login')} className="text-xs text-slate-400 hover:text-agrama-400 transition-colors px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
          <i className="fas fa-shield-halved mr-1.5" />Admin
        </button>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-8 max-w-lg mx-auto w-full text-center">
        {/* Floating icon */}
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-agrama-500 to-agrama-700 flex items-center justify-center mb-6 shadow-glow animate-float mx-auto">
          <i className="fas fa-landmark text-white text-4xl" />
        </div>

        <div className="animate-fade-up">
          <div className="inline-flex items-center gap-2 bg-agrama-500/10 border border-agrama-500/20 text-agrama-400 text-xs font-mono px-3 py-1.5 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-agrama-400 animate-pulse" />
            Blockchain-Secured Portal
          </div>
          <h1 className="text-4xl font-extrabold text-white font-display leading-tight mb-3">
            Agrama<br />
            <span className="bg-gradient-to-r from-agrama-400 to-agrama-200 bg-clip-text text-transparent">Panchayathi</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed mb-8">
            Report civic issues, track resolutions, and connect with your village government — all in one secure app.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          {[['link', 'Blockchain'], ['map-location-dot', 'Live Map'], ['camera', 'Photo Upload'], ['bell', 'Alerts']].map(([icon, label]) => (
            <span key={label} className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-slate-300 text-xs px-3 py-1.5 rounded-full">
              <i className={`fas fa-${icon} text-agrama-400`} />{label}
            </span>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="w-full space-y-3 animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <button onClick={() => nav('/login')} className="btn-primary w-full py-4 text-base">
            <i className="fas fa-sign-in-alt" />Login to Portal
          </button>
          <button onClick={() => nav('/register')} className="btn-secondary w-full py-4 text-base border border-white/10">
            <i className="fas fa-user-plus" />New Registration
          </button>
        </div>

        {/* Stats row */}
        <div className="flex justify-center gap-8 mt-10 pt-6 border-t border-white/5 w-full">
          {[['1000+', 'Issues Resolved'], ['50+', 'Villages'], ['100%', 'Blockchain Secured']].map(([val, lbl]) => (
            <div key={lbl} className="text-center">
              <p className="text-lg font-bold text-agrama-400 font-display">{val}</p>
              <p className="text-[10px] text-slate-500">{lbl}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
