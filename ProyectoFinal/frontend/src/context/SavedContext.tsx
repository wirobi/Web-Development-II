import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { errorMessage } from '../api/client';
import { fetchSaved, saveNews, unsaveNews } from '../api/saved';
import type { News } from '../types';
import { t } from '../i18n';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface SavedValue {
  // Solo los lectores (rol cliente) pueden guardar noticias.
  enabled: boolean;
  news: News[] | null;
  loading: boolean;
  error: string | null;
  // Tope del plan: 0 = sin acceso, null = sin límite.
  limit: number | null;
  isSaved: (id: number) => boolean;
  toggle: (item: News) => Promise<void>;
  reload: () => void;
}

const SavedContext = createContext<SavedValue | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const enabled = user?.role === 'cliente';
  const limit = user?.maxSaved ?? null;

  const [news, setNews] = useState<News[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Carga la lista al iniciar sesión y la limpia al salir. Con el plan Free no hay nada que consultar.
  useEffect(() => {
    if (!enabled || limit === 0) {
      setNews(enabled ? [] : null);
      setError(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchSaved(controller.signal)
      .then(setNews)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [enabled, limit, user?.id, attempt]);

  const isSaved = useCallback((id: number) => news?.some((item) => item.id === id) ?? false, [news]);

  // Evita que un doble toque envíe dos veces la misma petición y duplique la noticia en la lista.
  const pending = useRef(new Set<number>());

  const toggle = useCallback(
    async (item: News) => {
      if (pending.current.has(item.id)) return;
      if (limit === 0) {
        notify({ tone: 'info', title: t('save.upgrade_title'), message: t('save.upgrade_msg', { plan: user?.planName ?? '' }) });
        return;
      }
      const saved = isSaved(item.id);
      pending.current.add(item.id);
      try {
        if (saved) {
          await unsaveNews(item.id);
          setNews((current) => current?.filter((n) => n.id !== item.id) ?? null);
        } else {
          await saveNews(item.id);
          setNews((current) => [item, ...(current ?? [])]);
          notify({ tone: 'success', title: t('save.saved_title'), message: t('save.saved_msg') });
        }
      } catch (err) {
        notify({ tone: 'error', title: t('save.error_title'), message: errorMessage(err) });
      } finally {
        pending.current.delete(item.id);
      }
    },
    [limit, isSaved, notify, user?.planName],
  );

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const value = useMemo(
    () => ({ enabled, news, loading, error, limit, isSaved, toggle, reload }),
    [enabled, news, loading, error, limit, isSaved, toggle, reload],
  );
  return <SavedContext value={value}>{children}</SavedContext>;
}

export function useSaved(): SavedValue {
  const context = useContext(SavedContext);
  if (!context) throw new Error('useSaved debe usarse dentro de SavedProvider');
  return context;
}
