import axios from 'axios'
import { useState } from 'react'

const API_BASE = '/api'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('login') // 'login' or 'forgot'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, { email, password })
      // Ensure onLogin is called with the token and user data
      onLogin(response.data.token, response.data.user) 
    } catch (error) {
      alert(error.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const validateEmail = (inputEmail) => {
    if (!inputEmail) return 'Email is required.';
    if (!/\S+@\S+\.\S+/.test(inputEmail)) return 'Email address is invalid.';
    return '';
  };

  const validatePassword = (inputPassword) => {
    if (!inputPassword) return 'Password is required.';
    if (inputPassword.length < 8) return 'Password must be at least 8 characters long.';
    if (!/[A-Z]/.test(inputPassword)) return 'Password must contain at least one uppercase letter.';
    if (!/[a-z]/.test(inputPassword)) return 'Password must contain at least one lowercase letter.';
    if (!/[0-9]/.test(inputPassword)) return 'Password must contain at least one number.';
    if (!/[^A-Za-z0-9]/.test(inputPassword)) return 'Password must contain at least one special character.';
    return '';
  };

  const handleSignUp = async (e) => {
    e.preventDefault()
    setLoading(true)

    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);

    setEmailError(emailValidation);
    setPasswordError(passwordValidation);

    if (emailValidation || passwordValidation) {
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post(`${API_BASE}/auth/register`, { email, password })
      onLogin(response.data.token, response.data.user)
    } catch (error) {
      alert(error.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/forgot-password`, { email });
      alert('Recovery token generated. Check your server console.');
      setView('login');
    } catch (error) {
      alert(error.response?.data?.error || 'Recovery failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="glass w-full max-w-md rounded-[2.5rem] shadow-2xl p-10">
        <div className="flex flex-col items-center -mt-24 mb-10">
          <img src={localStorage.getItem('userPhoto') || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=250&q=80"} 
               className="w-[130px] h-[130px] rounded-full border-4 border-indigo-500/50 shadow-2xl object-cover" alt="User" />
          <h1 className="text-3xl font-extrabold text-white mt-6 tracking-tight">Access Portal</h1>
          <p className="text-indigo-200/60 text-sm mt-1">Identity Verification Required</p>
        </div>

        {view === 'login' ? (
          <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-indigo-200 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
              required 
              className="custom-input" 
              placeholder="admin@innovation.lab" 
            />
            {emailError && <p className="text-red-400 text-xs mt-1 ml-1">{emailError}</p>}
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-indigo-200 uppercase tracking-widest ml-1">Security Key</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
              required 
              className="custom-input" 
              placeholder="••••••••" 
            />
            {passwordError && <p className="text-red-400 text-xs mt-1 ml-1">{passwordError}</p>}
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
              {loading ? 'Authenticating...' : 'Login'}
            </button>
            <button type="button" onClick={handleSignUp} disabled={loading || !!emailError || !!passwordError} className="flex-1 bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl font-bold transition-all border border-white/10 disabled:opacity-50">
              Sign Up
            </button>
          </div>
          <div className="text-center">
            <button type="button" onClick={() => setView('forgot')} className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest">Lost Credentials?</button>
          </div>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-indigo-200 uppercase tracking-widest ml-1">Recovery Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
                className="custom-input" 
                placeholder="admin@innovation.lab" 
              />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
              {loading ? 'Processing...' : 'Generate Reset Token'}
            </button>
            <div className="text-center">
              <button type="button" onClick={() => setView('login')} className="text-[10px] font-bold text-white/40 hover:text-white uppercase tracking-widest">Back to Portal</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
