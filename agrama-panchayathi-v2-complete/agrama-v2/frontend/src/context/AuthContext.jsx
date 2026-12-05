import { createContext, useContext, useState, useEffect } from 'react';
import { userLogin, adminLogin as adminLoginApi } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('agrama_token');
    const savedUser = localStorage.getItem('agrama_user');
    const savedAdmin = localStorage.getItem('agrama_admin');
    if (token && savedUser) setUser(JSON.parse(savedUser));
    if (token && savedAdmin) setAdmin(JSON.parse(savedAdmin));
    setLoading(false);
  }, []);

  const loginUser = async (name, houseNumber) => {
    const { data } = await userLogin({ name, houseNumber });
    localStorage.setItem('agrama_token', data.token);
    localStorage.setItem('agrama_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const loginAdmin = async (governmentId, panchayathNumber) => {
    const { data } = await adminLoginApi({ governmentId, panchayathNumber });
    localStorage.setItem('agrama_token', data.token);
    localStorage.setItem('agrama_admin', JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('agrama_token');
    localStorage.removeItem('agrama_user');
    localStorage.removeItem('agrama_admin');
    setUser(null); setAdmin(null);
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('agrama_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, admin, loading, loginUser, loginAdmin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
