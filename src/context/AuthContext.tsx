import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../services/api';
import type { User } from '../services/types';
import { load, save } from '../services/storage';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { fullName: string; email: string; phone: string; password: string }) => Promise<User>;
  logout: () => void;
  updateProfile: (id: string, data: Partial<Pick<User, 'fullName' | 'phone' | 'address'>>) => Promise<User>;
  changePassword: (id: string, current: string, next: string) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const session = load<User | null>('session', null);
    return session && localStorage.getItem('vc_jwt') ? session : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const found = await api.login(email, password);
      setUser(found);
      save('session', found);
      return found;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Login failed.';
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(
    async (data: { fullName: string; email: string; phone: string; password: string }) => {
      setLoading(true);
      setError(null);
      try {
        const created = await api.register(data);
        setUser(created);
        save('session', created);
        return created;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Registration failed.';
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const logout = useCallback(() => {
    setUser(null);
    save('session', null);
    if ('logout' in api && typeof api.logout === 'function') api.logout();
  }, []);

  const updateProfile = useCallback(
    async (id: string, data: Partial<Pick<User, 'fullName' | 'phone' | 'address'>>) => {
      const updated = await api.updateProfile(id, data);
      setUser((prev) => (prev && prev.id === id ? { ...prev, ...data } : prev));
      save('session', user);
      return updated;
    },
    [user],
  );

  const changePassword = useCallback(async (id: string, current: string, next: string) => {
    const updated = await api.changePassword(id, current, next);
    return updated;
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, login, register, logout, updateProfile, changePassword }),
    [user, loading, error, login, register, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
