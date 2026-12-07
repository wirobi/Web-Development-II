import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as authApi from '../api/auth';
import { ApiError } from '../api/client';
import { getLang, setLang } from '../i18n';
import type { Language, RegisterInput, User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  changeLanguage: (language: Language) => Promise<void>;
  expireSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Recupera la sesión al cargar la app; un 401 solo significa que no hay sesión iniciada.
  useEffect(() => {
    authApi
      .fetchMe()
      .then((me) => {
        setLang(me.language);
        setUser(me);
      })
      .catch((error: unknown) => {
        if (!(error instanceof ApiError && error.status === 401)) console.error(error);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const logged = await authApi.login(email, password);
    setLang(logged.language);
    setUser(logged);
    return logged;
  }, []);

  const register = useCallback(async (data: RegisterInput) => {
    const created = await authApi.register(data);
    setLang(created.language);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  // La interfaz cambia al instante y se revierte si el servidor no guarda la preferencia.
  const changeLanguage = useCallback(async (language: Language) => {
    const previous = getLang();
    setLang(language);
    try {
      setUser(await authApi.updateLanguage(language));
    } catch (error) {
      setLang(previous);
      throw error;
    }
  }, []);

  const expireSession = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, changeLanguage, expireSession }),
    [user, loading, login, register, logout, changeLanguage, expireSession],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
