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
}

export function Button({ variant = 'primary', loading = false, disabled, children, className = '', ...rest }: Props) {
  const { t } = useI18n();
  return (
    <button className={`${buttonClasses(variant)} ${className}`} disabled={disabled || loading} {...rest}>
      {loading ? t('common.processing') : children}
    </button>
  );
}
