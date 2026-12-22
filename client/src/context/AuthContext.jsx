import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

/**
 * JWT-ready authentication context shell.
 * Actual login, registration, and session verification will connect to
 * the Express + MongoDB backend (/api/auth/*) in future integration.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    return (
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
      null
    );
  });
  const [isLoading, setIsLoading] = useState(false);

  const setSession = useCallback(({ user: nextUser, token: nextToken, remember = false }) => {
    setUser(nextUser || null);
    setToken(nextToken || null);

    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);

    if (nextToken) {
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(TOKEN_STORAGE_KEY, nextToken);
    }
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      role: user?.role || null,
      isAuthenticated: Boolean(token && user),
      isLoading,
      setIsLoading,
      setSession,
      clearSession,
    }),
    [user, token, isLoading, setSession, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
