import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ role: 'admin', username: '', password: '', confirmPassword: '', wardNumber: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      toast.success('Register coming soon! Using admin login for now.');
      navigate('/admin/login');
    } catch {
      toast.error('Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="glass-gradient max-w-lg w-full p-10 rounded-3xl shadow-2xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-white mb-2">Create Account</h1>
          <p className="text-slate-400">Choose your role</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <select
            className="input-field"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          >
            <option value="admin">Admin / Department Staff</option>
            <option value="village">Village Head / Ward Staff</option>
          </select>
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
          <input
            type="password"
            placeholder="Confirm Password"
            className="input-field"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          />
          {formData.role === 'village' && (
            <input
              type="text"
              placeholder="Ward Number"
              className="input-field"
              value={formData.wardNumber}
              onChange={(e) => setFormData({ ...formData, wardNumber: e.target.value })}
            />
          )}
          <button type="submit" disabled={loading} className="w-full btn-primary text-lg py-4">
            {loading ? <i className="fas fa-spinner fa-spin mr-2" /> : <i className="fas fa-user-plus mr-2" />}
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-8 text-slate-400">
          Already have account? <a href="/admin/login" className="text-blue-400 hover:text-blue-300">Admin Login</a>
        </p>
      </div>
    </div>
  );
}
