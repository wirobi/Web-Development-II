import { useI18n } from '../i18n/useI18n';

export const STEP_FILL_MS = 450;

// La barra de un paso se rellena al completarlo, no al entrar.
export function SignupSteps({ current, completed, paid = true }: { current: 1 | 2 | 3; completed: number; paid?: boolean }) {
  const { t } = useI18n();
  const steps = paid ? [t('steps.plan'), t('steps.account'), t('steps.payment')] : [t('steps.plan'), t('steps.account')];

  return (
    <nav aria-label={t('steps.label')} className="mb-6">
      <p className="text-sm font-semibold text-brand">{t('steps.progress', { current, total: steps.length })}</p>
      <ol className={`mt-2 grid gap-2 ${steps.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {steps.map((label, index) => {
          const step = index + 1;
          const done = step <= completed;
          const active = step === current;
          return (
            <li key={label} aria-current={active ? 'step' : undefined} className="text-sm">
              <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                <span
                  className={`block h-full origin-left rounded-full bg-brand transition-transform ease-out motion-reduce:transition-none ${done ? 'scale-x-100' : 'scale-x-0'}`}
                  style={{ transitionDuration: `${STEP_FILL_MS}ms` }}
                />
              </span>
              <span className={`mt-2 flex items-center gap-2 ${active ? 'font-semibold text-ink' : 'text-ink-soft'}`}>
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${done || active ? 'bg-brand text-on-brand' : 'border border-line-input text-ink-soft'}`}
                  aria-hidden="true"
                >
                  {done ? (
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    step
                  )}
                </span>
                {label}
                {done && <span className="sr-only"> ({t('steps.done')})</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
