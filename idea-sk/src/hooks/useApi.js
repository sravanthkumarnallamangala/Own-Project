// src/hooks/useApi.js
import { useCallback } from 'react';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * useApi(token)
 *
 * Returns a thin fetch wrapper that automatically:
 *   - Sets the Authorization: Bearer <token> header
 *   - Parses JSON responses
 *   - Throws on non-2xx status codes
 */
export function useApi(token) {
  const request = useCallback(async (path, options = {}) => {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }

    return res.json();
  }, [token]);

  return {
    get:    (path)         => request(path),
    post:   (path, body)   => request(path, { method: 'POST', body }),
    patch:  (path, body)   => request(path, { method: 'PATCH', body }),
    delete: (path)         => request(path, { method: 'DELETE' }),
  };
}
