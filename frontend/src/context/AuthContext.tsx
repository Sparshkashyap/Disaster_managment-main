import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { User, UserRole } from '@/types';
import { authService } from '@/services';
import { apiClient, USE_MOCK } from '@/services/api/client';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<string>;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(!USE_MOCK && !!localStorage.getItem('dc_auth_token'));

  useEffect(() => {
    if (USE_MOCK || !localStorage.getItem('dc_auth_token')) return;
    let active = true;
    apiClient.get('/auth/me')
      .then(({ data }) => {
        if (!active) return;
        setUser(data.data);
        localStorage.setItem('dc_session_user', JSON.stringify(data.data));
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        localStorage.removeItem('dc_auth_token');
        localStorage.removeItem('dc_session_user');
      })
      .finally(() => { if (active) setInitializing(false); });
    return () => { active = false; };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        const u = await authService.login({ email, password });
        setUser(u);
        return u;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
      phone?: string;
    }) => {
      setLoading(true);
      try {
        const u = await authService.register(payload);
        setUser(u);
        return u;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    const res = await authService.forgotPassword(email);
    return res.message;
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]) => (user ? roles.includes(user.role) : false),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, initializing, login, register, logout, forgotPassword, hasRole }}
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
