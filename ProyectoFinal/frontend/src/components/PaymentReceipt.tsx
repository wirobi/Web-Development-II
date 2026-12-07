import type { ReactNode } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { SubscriptionPayment } from '../types';
import { formatDate, formatMoney } from '../utils/format';

interface Props {
  title: string;
  message: string;
  payment: SubscriptionPayment | null;
  children?: ReactNode;
}

export function PaymentReceipt({ title, message, payment, children }: Props) {
  const { t } = useI18n();
  const rows = payment
    ? [
        [t('receipt.plan'), t('receipt.plan_value', { plan: payment.planName })],
        [t('receipt.amount'), formatMoney(payment.amount)],
        [t('receipt.card'), `•••• ${payment.cardLast4}`],
        [t('receipt.date'), formatDate(payment.paidAt)],
      ]
    : [];

  return (
    <section role="status" aria-live="polite" className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
      <span className="pop-in mx-auto grid size-16 place-items-center rounded-full bg-success-bg text-success">
        <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path className="draw-check" d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <h1 className="rise-in mt-5 font-serif text-3xl font-bold text-ink" style={{ animationDelay: '120ms' }}>{title}</h1>
      <p className="rise-in mt-2 text-ink-soft" style={{ animationDelay: '180ms' }}>{message}</p>

      {payment && (
        <div className="rise-in mt-6 rounded-xl bg-page p-5 text-left text-sm" style={{ animationDelay: '260ms' }}>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-ink-soft">{t('receipt.title')}</h2>
          <dl className="space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-ink-soft">{label}</dt>
              <dd className="font-semibold tabular-nums text-ink">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">{t('receipt.status')}</dt>
            <dd>
              <span className="rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-bold uppercase text-success">{t('payment.aprobado')}</span>
            </dd>
          </div>
          </dl>
        </div>
      )}

      {children && <div className="rise-in mt-6 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '340ms' }}>{children}</div>}
    </section>
  );
}
