import { useCallback, useEffect, useMemo, useState } from 'react';
import { staffAuthService } from '../services/api.js';
import StaffAuthContext from './StaffAuthContext.js';

export function StaffAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (window.location.pathname === '/admin/login') {
      setIsLoading(false);
      return undefined;
    }

    let active = true;
    staffAuthService.me()
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await staffAuthService.login(credentials);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await staffAuthService.logout();
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: Boolean(user),
  }), [user, login, logout, isLoading]);

  return <StaffAuthContext.Provider value={value}>{children}</StaffAuthContext.Provider>;
}
