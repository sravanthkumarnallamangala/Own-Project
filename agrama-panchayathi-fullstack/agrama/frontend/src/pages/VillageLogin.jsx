import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function VillageLogin() {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth(); // Update for village

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      toast.success('Village login coming soon!');
      navigate('/village/dashboard');
    } catch {
      toast.error('Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="glass-gradient max-w-md w-full p-10 rounded-3xl shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-2xl bg-emerald-500/30 border-2 border-emerald-500/50 mx-auto mb-6 flex items-center justify-center">
            <i className="fas fa-users text-2xl text-emerald-400" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Village Head Login</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            placeholder="Username"
            className="input-field"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            className="input-field"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button type="submit" disabled={loading} className="w-full btn-primary text-lg py-4">
            {loading ? <i className="fas fa-spinner fa-spin mr-2" /> : <i className="fas fa-sign-in-alt mr-2" />}
            {loading ? 'Signing In...' : 'Village Login'}
          </button>
        </form>
        <p className="text-center mt-8 text-slate-400">
          <a href="/register" className="text-emerald-400 hover:text-emerald-300">Register as Village Head</a>
        </p>
      </div>
    </div>
  );
}
