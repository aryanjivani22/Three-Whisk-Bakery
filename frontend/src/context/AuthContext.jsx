import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/api.js';
import AuthContext from './authContext.js';

const STORAGE_KEY = 'three-whisk-user';
const TOKEN_KEY = 'three-whisk-token';

function readStoredUser() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }
  catch { localStorage.removeItem(STORAGE_KEY); return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return undefined;
    let active = true;
    authService.me()
      .then(({ user: verifiedUser }) => {
        if (!active) return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(verifiedUser));
        setUser(verifiedUser);
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(STORAGE_KEY);
        setUser(null);
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(async (details) => {
    const result = await authService.register(details);
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, register, logout, isLoading, isAuthenticated: Boolean(user) }), [user, login, register, logout, isLoading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
