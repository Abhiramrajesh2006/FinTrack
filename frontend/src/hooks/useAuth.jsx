import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY, USER_KEY } from '../services/apiClient';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    const theme = user?.theme_preference || 'light';
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [user?.theme_preference]);

  const persistSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);

    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
    else localStorage.removeItem(TOKEN_KEY);
  }, []);

  // Re-validate stored token against /api/auth/me on initial load
  useEffect(() => {
    if (!token) {
      setInitializing(false);
      return;
    }
    let active = true;
    authService
      .fetchCurrentUser()
      .then((freshUser) => {
        if (active) persistSession(freshUser, token);
      })
      .catch(() => {
        if (active) persistSession(null, null);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });
    return () => {
      active = false;
    };
  }, [token, persistSession]);

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const data = await authService.loginUser({ email, password });
      persistSession(data.user, data.token);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ full_name, email, password }) => {
    setLoading(true);
    try {
      const data = await authService.registerUser({ full_name, email, password });
      persistSession(data.user, data.token);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const updateUserPreferences = async (updates) => {
    const updated = await authService.updateProfile(updates);
    persistSession(updated, token);
    return updated;
  };

  const changeUserPassword = async (payload) => {
    return authService.changePassword(payload);
  };

  const logout = () => {
    persistSession(null, null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        loading,
        initializing,
        login,
        register,
        logout,
        updateUserPreferences,
        changeUserPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
