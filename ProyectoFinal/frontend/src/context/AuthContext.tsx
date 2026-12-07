import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as authApi from '../api/auth';
import { ApiError } from '../api/client';
import { getLang, setLang } from '../i18n';
import type { CardInput, Language, PlanResult, RegisterInput, User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterInput) => Promise<PlanResult>;
  logout: () => Promise<void>;
  changeLanguage: (language: Language) => Promise<void>;
  changePlan: (planId: number, card?: CardInput) => Promise<PlanResult>;
  expireSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Un 401 aquí solo indica que no hay sesión.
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
    setLang(created.user.language);
    setUser(created.user);
    return created;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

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

  const changePlan = useCallback(async (planId: number, card?: CardInput) => {
    const result = await authApi.updatePlan(planId, card);
    setUser(result.user);
    return result;
  }, []);

  const expireSession = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, changeLanguage, changePlan, expireSession }),
    [user, loading, login, register, logout, changeLanguage, changePlan, expireSession],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
