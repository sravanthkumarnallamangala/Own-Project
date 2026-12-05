// src/hooks/useAuth.js
import { useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../config/firebase.js';

/**
 * useAuth()
 *
 * Manages the Firebase auth lifecycle:
 *   - Listens for auth state changes
 *   - Provides login / register / logout helpers
 *   - Exposes the raw ID token for API calls
 */
export function useAuth() {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const idToken = await firebaseUser.getIdToken();
        setUser(firebaseUser);
        setToken(idToken);
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  /** Refresh the token (tokens expire after 1 hour) */
  const refreshToken = async () => {
    if (!auth.currentUser) return null;
    const idToken = await auth.currentUser.getIdToken(true);
    setToken(idToken);
    return idToken;
  };

  const loginAnon   = () => signInAnonymously(auth);
  const login       = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const register    = (email, password) => createUserWithEmailAndPassword(auth, email, password);
  const logout      = () => signOut(auth);

  return { user, token, loading, loginAnon, login, register, logout, refreshToken };
}
