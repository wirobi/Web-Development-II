import { useEffect, useRef, useState } from 'react';
import { useAccessibility, type TextSize } from '../hooks/useAccessibility';
import type { Key } from '../i18n';
import { useI18n } from '../i18n/useI18n';

const SIZES: { value: TextSize; label: string; aria: Key }[] = [
  { value: 'normal', label: 'A', aria: 'a11y.size_normal' },
  { value: 'large', label: 'A+', aria: 'a11y.size_large' },
  { value: 'xlarge', label: 'A++', aria: 'a11y.size_xlarge' },
];

function Switch({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="text-xs text-ink-soft">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-line-input'}`}
      >
        <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

export function AccessibilityMenu() {
  const { prefs, update, reset } = useAccessibility();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onClick = (e: MouseEvent) => !wrapper.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section id="panel-accesibilidad" aria-label={t('a11y.options')} className="a11y-panel w-72 rounded-2xl border border-line bg-surface p-4 shadow-2xl">
          <h2 className="font-serif text-lg font-bold text-ink">{t('a11y.title')}</h2>
          <div className="mt-3 flex flex-col gap-4">
            <Switch label={t('a11y.reduce')} hint={t('a11y.reduce_hint')} checked={prefs.reduceEffects} onChange={(v) => update({ reduceEffects: v })} />
            <div>
              <p className="text-sm font-semibold text-ink">{t('a11y.text_size')}</p>
              <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label={t('a11y.text_size')}>
                {SIZES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    aria-pressed={prefs.textSize === s.value}
                    aria-label={t(s.aria)}
                    onClick={() => update({ textSize: s.value })}
                    className={`min-h-11 rounded-lg border text-sm font-bold transition ${prefs.textSize === s.value ? 'border-brand bg-brand text-on-brand' : 'border-line-input bg-surface text-ink hover:bg-brand-soft'}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <Switch label={t('a11y.underline')} hint={t('a11y.underline_hint')} checked={prefs.underlineLinks} onChange={(v) => update({ underlineLinks: v })} />
            <button type="button" onClick={reset} className="min-h-11 rounded-lg border border-line-input text-sm font-semibold text-ink hover:bg-brand-soft">
              {t('a11y.reset')}
            </button>
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="panel-accesibilidad"
        aria-label={t('a11y.options')}
        className="grid size-14 place-items-center rounded-full bg-sky text-white shadow-xl ring-4 ring-surface transition active:scale-95 hover:scale-105"
      >
        <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="4.2" r="2.1" />
          <path d="M4.5 8.3c0-.5.4-.9.9-.9h13.2c.5 0 .9.4.9.9s-.4.9-.9.9H14v4.2l1.9 6.4a.95.95 0 0 1-1.8.6L12 15.6l-2.1 5.8a.95.95 0 0 1-1.8-.6L10 13.4V9.2H5.4a.9.9 0 0 1-.9-.9Z" />
        </svg>
      </button>
    </div>
  );
}
