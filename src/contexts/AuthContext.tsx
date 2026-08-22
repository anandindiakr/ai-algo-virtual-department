import { createContext, useContext, useEffect, useState, type ReactNode, useCallback } from 'react';
import { getToken, setToken, clearToken } from '../lib/auth';

interface AuthContextType {
  user: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function validate() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok && !cancelled) {
          const data = await res.json();
          setUser(data.username || null);
        } else if (!cancelled) {
          clearToken();
        }
      } catch {
        // Server unreachable — keep the token but stay on the login screen.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    validate();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }
    setToken(data.token);
    setUser(data.username);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
