import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearStoredToken,
  getStoredToken,
  saveStoredToken,
  setUnauthorizedHandler,
} from '../services/api';
import { getCurrentUserRequest, loginRequest } from '../services/authService';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'patient':
      return '/patient/dashboard';
    case 'doctor':
      return '/doctor/dashboard';
    case 'admin':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

/**
 * Manages JWT-backed authentication state using the SmartCare Express API.
 * Passwords are never stored in browser storage.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const clearSession = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setToken(null);
  }, []);

  const setSession = useCallback(
    ({ user: nextUser, token: nextToken, remember = false }) => {
      if (nextToken) {
        saveStoredToken(nextToken, remember);
        setToken(nextToken);
      } else {
        clearStoredToken();
        setToken(null);
      }
      setUser(nextUser || null);
    },
    []
  );

  // Clear session automatically if any protected API returns 401
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // Verify existing JWT on initial app load via /api/auth/me
  useEffect(() => {
    let isMounted = true;

    async function hydrateUser() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        if (isMounted) setIsInitialized(true);
        return;
      }

      try {
        const response = await getCurrentUserRequest();
        if (isMounted && response?.data) {
          setUser(response.data);
          setToken(existingToken);
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setIsInitialized(true);
        }
      }
    }

    hydrateUser();

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async ({ email, password, remember = false }) => {
      setIsLoading(true);
      try {
        const response = await loginRequest({ email, password });
        if (!response?.token || !response?.user) {
          throw new Error('Unexpected response from authentication server.');
        }
        setSession({
          user: response.user,
          token: response.token,
          remember,
        });
        return response.user;
      } finally {
        setIsLoading(false);
      }
    },
    [setSession]
  );

  const refreshUser = useCallback(async () => {
    const response = await getCurrentUserRequest();
    if (response?.data) {
      setUser(response.data);
    }
    return response?.data || null;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      role: user?.role || null,
      isAuthenticated: Boolean(token && user),
      isLoading,
      isInitialized,
      login,
      logout,
      refreshUser,
      setSession,
      clearSession,
    }),
    [
      user,
      token,
      isLoading,
      isInitialized,
      login,
      logout,
      refreshUser,
      setSession,
      clearSession,
    ]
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
