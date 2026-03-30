import { createContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, loginUser, registerUser } from '../services/authService';
import { clearStoredAuth, getStoredAuth, setStoredAuth } from '../utils/storage';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      if (!auth?.token) {
        setIsInitializing(false);
        return;
      }

      try {
        const me = await getCurrentUser();
        const merged = {
          token: auth.token,
          user: me.data,
        };
        setAuth(merged);
        setStoredAuth(merged);
      } catch (_error) {
        clearStoredAuth();
        setAuth(null);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (payload) => {
    const data = await loginUser(payload);
    const nextAuth = { token: data.token, user: data.user };
    setAuth(nextAuth);
    setStoredAuth(nextAuth);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    const nextAuth = { token: data.token, user: data.user };
    setAuth(nextAuth);
    setStoredAuth(nextAuth);
    return data;
  };

  const logout = () => {
    clearStoredAuth();
    setAuth(null);
  };

  const value = useMemo(
    () => ({
      auth,
      isAuthenticated: Boolean(auth?.token),
      isInitializing,
      login,
      register,
      logout,
    }),
    [auth, isInitializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
