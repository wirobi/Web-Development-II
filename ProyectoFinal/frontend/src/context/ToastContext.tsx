import { useI18n } from '../i18n/useI18n';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

type ToastTone = 'success' | 'info' | 'error';

interface UndoAction {
  onUndo: () => void;
  onCommit: () => void | Promise<void>;
}

interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
  icon?: 'logout';
  undo?: UndoAction;
}

interface ToastApi {
  notify: (toast: Omit<Toast, 'id'>) => void;
}

const DURATION_MS = 4500;
const UNDO_DURATION_MS = 7000;
const MAX_VISIBLE = 3;
const ToastContext = createContext<ToastApi | null>(null);

const TONE_STYLES: Record<ToastTone, { icon: string; bar: string }> = {
  success: { icon: 'bg-success-bg text-success', bar: 'bg-success' },
  info: { icon: 'bg-brand-soft text-brand', bar: 'bg-brand' },
  error: { icon: 'bg-danger-bg text-danger', bar: 'bg-danger' },
};

const ICON_PATH: Record<'success' | 'logout' | 'info' | 'error', string> = {
  success: 'm5 12.5 4.5 4.5L19 7.5',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  info: 'M12 11v6M12 7.5v.01',
  error: 'M12 7v6M12 16.5v.01',
};

function ToastItem({ toast, onClose, onUndo }: { toast: Toast; onClose: (id: number) => void; onUndo: (id: number) => void }) {
  const duration = toast.undo ? UNDO_DURATION_MS : DURATION_MS;
  const { t } = useI18n();

  useEffect(() => {
    const timer = window.setTimeout(() => onClose(toast.id), duration);
    return () => window.clearTimeout(timer);
  }, [toast.id, duration, onClose]);

  const style = TONE_STYLES[toast.tone];
  const icon = toast.tone === 'success' ? 'success' : toast.icon === 'logout' ? 'logout' : toast.tone;

  return (
    <div className="toast-in pointer-events-auto relative overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
      <div className="flex items-start gap-3 p-4 pr-3">
        <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full ${style.icon}`}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={ICON_PATH[icon]} />
          </svg>
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-bold text-ink">{toast.title}</p>
          {toast.message && <p className="mt-0.5 text-sm text-ink-soft">{toast.message}</p>}
          {toast.undo && (
            <button
              type="button"
              onClick={() => onUndo(toast.id)}
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand/30 bg-brand-soft px-3 text-sm font-bold text-brand transition-colors hover:border-brand hover:bg-brand hover:text-on-brand active:scale-95"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
              </svg>
              {t('common.undo')}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onClose(toast.id)}
          aria-label={t('common.close_toast')}
          className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-brand-soft hover:text-ink"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <span aria-hidden="true" className={`toast-timer absolute inset-x-0 bottom-0 h-1 origin-left ${style.bar}`} style={{ animationDuration: `${duration}ms` }} />
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastsRef = useRef<Toast[]>([]);
  const nextId = useRef(1);

  // La referencia evita que temporizadores y avisos consecutivos operen sobre una lista desactualizada.
  const update = useCallback((next: Toast[]) => {
    toastsRef.current = next;
    setToasts(next);
  }, []);

  const finish = useCallback(
    (id: number, undone: boolean) => {
      const toast = toastsRef.current.find((item) => item.id === id);
      if (!toast) return;
      update(toastsRef.current.filter((item) => item.id !== id));
      if (toast.undo) {
        if (undone) toast.undo.onUndo();
        else void toast.undo.onCommit();
      }
    },
    [update],
  );

  const close = useCallback((id: number) => finish(id, false), [finish]);
  const undo = useCallback((id: number) => finish(id, true), [finish]);

  const notify = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = nextId.current++;
      update([...toastsRef.current, { ...toast, id }]);
      // Se usa el cierre normal para resolver las acciones pendientes de los avisos que salen por cupo.
      const overflow = toastsRef.current.slice(0, Math.max(0, toastsRef.current.length - MAX_VISIBLE));
      overflow.forEach((item) => finish(item.id, false));
    },
    [update, finish],
  );

  const api = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 top-20 z-50 flex flex-col items-stretch gap-3 sm:left-auto sm:right-6 sm:w-96">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={close} onUndo={undo} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast debe usarse dentro de ToastProvider');
  return context;
}
