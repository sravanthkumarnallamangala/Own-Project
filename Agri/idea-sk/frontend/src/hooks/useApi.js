// src/hooks/useApi.js
// Thin wrapper around fetch that auto-attaches the Firebase ID token.

import { useState, useCallback } from "react";
import { auth } from "../config/firebase.js";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function getToken() {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}

export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const request = useCallback(async (path, options = {}) => {
    setLoading(true);
    setError(null);
    try {
      const token   = await getToken();
      const headers = { "Content-Type": "application/json", ...options.headers };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res  = await fetch(`${BASE}${path}`, { ...options, headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { request, loading, error };
}
