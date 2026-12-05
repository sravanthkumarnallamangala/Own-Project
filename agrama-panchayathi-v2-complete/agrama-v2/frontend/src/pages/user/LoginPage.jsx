import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { BackgroundOrbs } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ name: '', houseNumber: '' });
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const { loginUser } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.houseNumber.trim())
      return toast.error('Enter your name and house number.');
    setLoading(true);
    try {
      await loginUser(form.name.trim(), form.houseNumber.trim());
      toast.success('Welcome back!');
      nav('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-night-950 relative flex flex-col items-center justify-center px-5 py-8">
      <BackgroundOrbs />
      <div className="relative z-10 w-full max-w-sm animate-fade-up">
        {/* Back */}
        <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
          <i className="fas fa-arrow-left" /> Back
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-agrama-500/20 border border-agrama-500/30 flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-house-user text-agrama-400 text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white font-display">Welcome Back</h1>
          <p className="text-slate-400 text-sm mt-1">Sign in with your name & house number</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Your Full Name</label>
              <div className="relative">
                <i className="fas fa-user absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input className="input pl-10" placeholder="e.g. Arjun Kumar" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">House Number <span className="text-agrama-400 normal-case">(Password)</span></label>
              <div className="relative">
                <i className="fas fa-hashtag absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input className="input pl-10 pr-10 font-mono" type={showPwd ? 'text' : 'password'}
                  placeholder="e.g. 42-B" value={form.houseNumber}
                  onChange={e => setForm(f => ({ ...f, houseNumber: e.target.value }))} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  <i className={`fas fa-eye${showPwd ? '-slash' : ''}`} />
                </button>
              </div>
            </div>

            <div className="p-3 bg-agrama-500/5 border border-agrama-500/15 rounded-xl">
              <p className="text-xs text-agrama-300 flex items-start gap-2">
                <i className="fas fa-info-circle mt-0.5 flex-shrink-0" />
                Your house number is your password. Keep it private.
              </p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? <><i className="fas fa-spinner fa-spin" />Signing in...</> : <><i className="fas fa-sign-in-alt" />Sign In</>}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-sm text-slate-400">
              New resident?{' '}
              <Link to="/register" className="text-agrama-400 hover:text-agrama-300 font-medium">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
