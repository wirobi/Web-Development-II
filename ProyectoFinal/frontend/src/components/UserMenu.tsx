import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { errorMessage } from '../api/client';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useI18n } from '../i18n/useI18n';
import type { User } from '../types';
import { initialsOf } from '../utils/format';

const itemClass =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink transition-colors hover:bg-brand-soft focus-visible:bg-brand-soft';

interface Props {
  user: User;
  onLogout: () => void;
  onNavigate?: () => void;
}

export function UserMenu({ user, onLogout, onNavigate }: Props) {
  const { t } = useI18n();
  const { changeLanguage } = useAuth();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const initials = initialsOf(user.name);
  const firstName = user.name.split(' ')[0];

  return (
    <div ref={root} className="relative md:ml-2">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t('user.account_of', { name: user.name })}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-line-input bg-surface py-1 pl-1 pr-3 transition-colors hover:bg-brand-soft"
      >
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-brand text-sm font-bold text-on-brand">
          {initials}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold text-ink lg:block">{firstName}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 text-ink-soft transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          id={panelId}
          role="group"
          aria-label={t('user.menu')}
          className="page-enter absolute left-0 top-full z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] origin-top rounded-xl border border-line bg-surface p-2 shadow-xl md:left-auto md:right-0"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-base font-bold text-on-brand">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="break-words font-semibold leading-tight text-ink">{user.name}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
            </div>
          </div>

          <dl className="mx-3 mb-2 grid grid-cols-2 gap-2 rounded-lg bg-brand-soft p-3 text-xs">
            <div>
              <dt className="text-ink-soft">{t('user.role')}</dt>
              <dd className="mt-0.5 font-bold text-ink">{t(`role.${user.role}` as const)}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">{t('user.plan')}</dt>
              <dd className="mt-0.5 font-bold text-ink">{user.planName ?? t('user.no_plan')}</dd>
            </div>
          </dl>

          <div className="mx-3 mb-2 flex items-center justify-between gap-3">
            <span className="text-xs text-ink-soft">{t('user.language')}</span>
            <LanguageSwitcher
              className=""
              onSelect={(language) =>
                changeLanguage(language).catch((error: unknown) =>
                  notify({ tone: 'error', title: t('lang.error'), message: errorMessage(error) }),
                )
              }
            />
          </div>

          {user.role !== 'cliente' && (
            <Link
              to={ROLE_HOME[user.role]}
              className={itemClass}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              {t('nav.panel')}
            </Link>
          )}

          <div role="separator" className="my-2 border-t border-line" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-bg focus-visible:bg-danger-bg"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            {t('user.logout')}
          </button>
        </div>
      )}
    </div>
  );
}
