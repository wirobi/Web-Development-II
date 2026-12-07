import type { ButtonHTMLAttributes } from 'react';
import { useI18n } from '../i18n/useI18n';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid';

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-on-brand hover:bg-brand-strong',
  secondary: 'border border-line-input bg-surface text-ink hover:bg-brand-soft',
  ghost: 'text-brand hover:bg-brand-soft',
  danger: 'border border-danger text-danger hover:bg-danger-bg',
  'danger-solid': 'bg-danger text-white hover:opacity-90',
};

export const buttonClasses = (variant: ButtonVariant = 'primary') => `${BASE} ${VARIANTS[variant]}`;

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  loadingLabel?: string;
}

export function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} animate-spin motion-reduce:animate-none`} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Button({ variant = 'primary', loading = false, loadingLabel, disabled, children, className = '', ...rest }: Props) {
  const { t } = useI18n();
  return (
    <button className={`${buttonClasses(variant)} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? (
        <>
          <Spinner />
          {loadingLabel ?? t('common.processing')}
        </>
      ) : (
        children
      )}
    </button>
  );
}
