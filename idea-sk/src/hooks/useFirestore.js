// src/hooks/useFirestore.js
import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * useFirestore(resource) - Refactored for MongoDB via Express API
 *
 * Fetches data from the backend and returns:
 *   { data, loading, error, add, update, remove }
 */
export function useFirestore(resource) {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const { token } = useAuth();

  const fetchOptions = {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  useEffect(() => {
    if (!resource || !token) return;

    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/${resource}`, fetchOptions);
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [resource, token]);

  const add = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/${resource}`, {
        ...fetchOptions,
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const newItem = await res.json();
      setData(prev => [newItem, ...prev]);
      return newItem;
    } catch (err) {
      throw err;
    }
  };

  const update = async (id, payload) => {
    try {
      const res = await fetch(`${API_BASE}/${resource}/${id}`, {
        ...fetchOptions,
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      const updated = await res.json();
      setData(prev => prev.map(item => item.id === id ? updated : item));
    } catch (err) {
      throw err;
    }
  };

  const remove = async (id) => {
    try {
      await fetch(`${API_BASE}/${resource}/${id}`, { ...fetchOptions, method: 'DELETE' });
      setData(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      throw err;
    }
  };

  return { data, loading, error, add, update, remove };
}
