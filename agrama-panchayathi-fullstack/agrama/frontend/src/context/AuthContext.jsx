import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // admin or village
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('agrama_user');
    const token = localStorage.getItem('agrama_token');
    if (saved && token) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = async (username, password, role = 'admin') => {
    try {
      const endpoint = role === 'village' ? '/village/login' : '/auth/login';
      const { data } = await api.post(endpoint, { username, password });
      localStorage.setItem('agrama_token', data.token);
      localStorage.setItem('agrama_user', JSON.stringify(data.admin || data.village));
      setUser(data.admin || data.village);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('agrama_token');
    localStorage.removeItem('agrama_user');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
