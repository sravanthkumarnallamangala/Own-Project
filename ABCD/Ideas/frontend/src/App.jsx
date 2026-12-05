import axios from 'axios';
import { useEffect, useState } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes, useNavigate } from 'react-router-dom';

// Import your components
import Dashboard from './components/Dashboard';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import Login from './components/Login';
import ResetPassword from './components/ResetPassword';

const API_BASE = '/api'; // Ensure this matches your backend API base URL

function AppContent() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true); // Start loading true to fetch user
  const navigate = useNavigate();

  // Effect to check authentication status on app load or token change
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        try {
          const response = await axios.get(`${API_BASE}/user/profile`);
          setUser(response.data);
          
          // Redirect to dashboard if authenticated user is at the entry portal
          if (window.location.pathname === '/' || window.location.pathname.startsWith('/login')) {
            navigate('/dashboard');
          }
        } catch (error) {
          console.error('Failed to fetch user profile:', error);
          // Token might be expired or invalid, force logout
          handleLogout();
        }
      } else {
        setUser(null);
        // Redirect to portal if session token is missing and not performing recovery
        if (!window.location.pathname.startsWith('/reset-password/')) {
          navigate('/');
        }
      }
      setLoading(false); // Finished initial loading attempt
    };

    fetchUserProfile();
  }, [token, navigate]); // Re-run if token changes or navigate function changes

  const handleLogin = (newToken, userData) => {
    localStorage.setItem('token', newToken);
    setToken(newToken); // This will trigger the useEffect to fetch profile and navigate
    setUser(userData); // Optimistically set user, useEffect will re-verify
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    navigate('/dashboard'); // Navigate to dashboard on successful login
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    navigate('/'); // Navigate to login on logout
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  // Show global loading spinner while initial user profile is being fetched
  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ErrorBoundary>
      <Routes>
        {/* Entry Portals */}
        <Route 
          path="/" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" replace />} 
        />
        <Route 
          path="/login" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" replace />} 
        />
        
        {/* Identity Recovery */}
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Secure Environment */}
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard user={user} token={token} onLogout={handleLogout} onUpdateUser={handleUpdateUser} /> : <Navigate to="/" replace />} 
        />

        {/* Global Redirect Fallback */}
        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;