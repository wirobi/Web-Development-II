import type { ReactNode } from 'react';

type Tone = 'info' | 'success' | 'warning' | 'error';

const STYLES: Record<Tone, string> = {
  info: 'border-info/40 bg-info-bg text-info',
  success: 'border-success/40 bg-success-bg text-success',
  warning: 'border-warning/40 bg-warning-bg text-warning',
  error: 'border-danger/40 bg-danger-bg text-danger',
};

export function Alert({ tone = 'info', title, children }: { tone?: Tone; title?: string; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${STYLES[tone]}`}>
      {title && <p className="font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
