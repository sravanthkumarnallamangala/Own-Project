import axios from 'axios';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const API_BASE = '/api';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Credentials do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/auth/reset-password/${token}`, { password });
      alert(response.data.message);
      navigate('/'); // Return to Login Portal
    } catch (err) {
      setError(err.response?.data?.error || 'System synchronization failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="glass w-full max-w-md rounded-[2.5rem] shadow-2xl p-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center font-bold text-3xl shadow-lg mb-6">I</div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Reset Identity</h1>
          <p className="text-indigo-200/60 text-sm mt-1">Establish New Security Protocol</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-indigo-200 uppercase tracking-widest ml-1">New Security Key</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              className="w-full custom-input" 
              placeholder="••••••••" 
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-indigo-200 uppercase tracking-widest ml-1">Confirm New Key</label>
            <input 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required 
              className="w-full custom-input" 
              placeholder="••••••••" 
            />
            {error && <p className="text-red-400 text-xs mt-1 ml-1">{error}</p>}
          </div>
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
            {loading ? 'Synchronizing...' : 'Finalize Reset'}
          </button>
          <div className="text-center">
            <button type="button" onClick={() => navigate('/')} className="text-[10px] font-bold text-white/40 hover:text-white uppercase tracking-widest">Abort Protocol</button>
          </div>
        </form>
      </div>
    </div>
  );
}