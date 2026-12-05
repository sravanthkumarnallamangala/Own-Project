import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-gov-dark/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <i className="fas fa-landmark text-white text-lg" />
          </div>
          <div>
            <h1 className="font-bold text-white leading-none text-base">Agrama Panchayathi</h1>
            <span className="text-[10px] text-blue-400 font-mono uppercase tracking-widest">Smart Portal</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <Link to="/" className={`btn-ghost text-sm ${isActive('/') ? 'text-white bg-white/5' : ''}`}>
            <i className="fas fa-file-alt mr-2" />Report Issue
          </Link>
          <Link to="/track" className={`btn-ghost text-sm ${isActive('/track') ? 'text-white bg-white/5' : ''}`}>
            <i className="fas fa-search mr-2" />Track Status
          </Link>
          {user ? (
            <>
              <Link to="/admin" className={`btn-ghost text-sm ${isActive('/admin') ? 'text-white bg-white/5' : ''}`}>
                <i className="fas fa-shield-alt mr-2" />Dashboard
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} className="btn-ghost text-sm text-red-400 hover:text-red-300">
                <i className="fas fa-sign-out-alt mr-2" />Logout
              </button>
            </>
          ) : (
            <Link to="/admin/login" className="btn-primary text-sm">
              <i className="fas fa-lock mr-2" />Admin Login
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-slate-400 hover:text-white p-2" onClick={() => setMenuOpen(!menuOpen)}>
          <i className={`fas fa-${menuOpen ? 'times' : 'bars'} text-xl`} />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/5 bg-gov-dark px-4 py-3 space-y-1">
          {[['/', 'file-alt', 'Report Issue'], ['/track', 'search', 'Track Status']].map(([path, icon, label]) => (
            <Link key={path} to={path} onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 py-3 px-3 rounded-xl text-sm ${isActive(path) ? 'text-white bg-white/5' : 'text-slate-400'}`}>
              <i className={`fas fa-${icon} w-4`} />{label}
            </Link>
          ))}
          {admin ? (
            <>
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 py-3 px-3 rounded-xl text-sm text-slate-400">
                <i className="fas fa-shield-alt w-4" />Dashboard
              </Link>
              <button onClick={() => { logout(); navigate('/'); setMenuOpen(false); }} className="w-full flex items-center gap-3 py-3 px-3 rounded-xl text-sm text-red-400">
                <i className="fas fa-sign-out-alt w-4" />Logout
              </button>
            </>
          ) : (
            <Link to="/admin/login" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 py-3 px-3 rounded-xl text-sm text-blue-400">
              <i className="fas fa-lock w-4" />Admin Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
