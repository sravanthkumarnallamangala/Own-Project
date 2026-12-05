import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { BackgroundOrbs } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { adminRegister } from '../../services/api';

export default function AdminLoginPage() {
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name:'', governmentId:'', panchayathNumber:'', villageName:'', panchayathArea:'' });
  const [loading, setLoading] = useState(false);
  const { loginAdmin } = useAuth();
  const nav = useNavigate();
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.governmentId || !form.panchayathNumber) return toast.error('Enter Government ID and Panchayath Number.');
    setLoading(true);
    try {
      await loginAdmin(form.governmentId, form.panchayathNumber);
      toast.success('Welcome, Admin!');
      nav('/admin/dashboard');
    } catch (err) { toast.error(err.response?.data?.message || 'Invalid credentials.'); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.governmentId || !form.panchayathNumber || !form.villageName || !form.panchayathArea)
      return toast.error('All fields required.');
    setLoading(true);
    try {
      await adminRegister(form);
      toast.success('Admin registered! Please login.');
      setMode('login');
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-night-950 relative flex flex-col items-center justify-center px-5 py-8">
      <BackgroundOrbs />
      <div className="relative z-10 w-full max-w-sm animate-fade-up">
        <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
          <i className="fas fa-arrow-left" />Back to Portal
        </Link>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-agrama-500/10 border border-agrama-500/20 flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-shield-halved text-agrama-400 text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white font-display">Admin Portal</h1>
          <p className="text-slate-400 text-sm mt-1">Panchayath Officer Access</p>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-5">
          {['login','register'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all
                ${mode === m ? 'bg-agrama-500 text-white' : 'text-slate-400 hover:text-white'}`}>
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <div className="card">
          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Government ID</label>
                <div className="relative">
                  <i className="fas fa-id-card absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input className="input pl-10 font-mono uppercase" placeholder="e.g. GOV12345"
                    value={form.governmentId} onChange={e => set('governmentId', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Panchayath Number <span className="text-agrama-400 normal-case">(Password)</span></label>
                <div className="relative">
                  <i className="fas fa-building-columns absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input className="input pl-10 font-mono" type="password" placeholder="Panchayath Number"
                    value={form.panchayathNumber} onChange={e => set('panchayathNumber', e.target.value)} />
                </div>
              </div>
              <div className="p-3 bg-agrama-500/5 border border-agrama-500/15 rounded-xl">
                <p className="text-xs text-agrama-300 flex items-start gap-2">
                  <i className="fas fa-info-circle mt-0.5" />
                  Your Panchayath Number is your password. Keep it confidential.
                </p>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                {loading ? <><i className="fas fa-spinner fa-spin" />Signing in...</> : <><i className="fas fa-sign-in-alt" />Sign In</>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              {[
                { key:'name', label:'Full Name', icon:'user', placeholder:'Officer Name' },
                { key:'governmentId', label:'Government ID', icon:'id-card', placeholder:'GOV12345', mono:true },
                { key:'panchayathNumber', label:'Panchayath Number (Password)', icon:'building-columns', placeholder:'Panchayath No.', mono:true },
                { key:'villageName', label:'Village Name', icon:'map-pin', placeholder:'Village / Town' },
                { key:'panchayathArea', label:'Panchayath Area', icon:'circle-nodes', placeholder:'Area jurisdiction' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{f.label}</label>
                  <div className="relative">
                    <i className={`fas fa-${f.icon} absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm`} />
                    <input className={`input pl-10 ${f.mono ? 'font-mono' : ''}`} placeholder={f.placeholder}
                      value={form[f.key]} onChange={e => set(f.key, e.target.value)} />
                  </div>
                </div>
              ))}
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                {loading ? <><i className="fas fa-spinner fa-spin" />Registering...</> : <><i className="fas fa-user-plus" />Register Admin</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
