import type { Lang } from '../i18n';
import { useI18n } from '../i18n/useI18n';

const OPTIONS: { code: Lang; label: string; native: string }[] = [
  { code: 'es', label: 'ES', native: 'Español' },
  { code: 'en', label: 'EN', native: 'English' },
];

// Cada opción lleva su atributo lang para que los lectores de pantalla pronuncien el nombre en su idioma.
interface Props {
  // Las cuentas guardan el idioma en el servidor; los visitantes solo lo cambian en el navegador.
  onSelect?: (lang: Lang) => void;
  className?: string;
}

export function LanguageSwitcher({ onSelect, className = 'self-start md:self-auto' }: Props) {
  const { lang, setLang, t } = useI18n();
  const select = onSelect ?? setLang;

  return (
    <div role="group" aria-label={t('lang.label')} className={`inline-flex items-center rounded-full border border-line-input p-0.5 ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-2 size-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
      {OPTIONS.map((option) => {
        const active = lang === option.code;
        return (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            aria-pressed={active}
            aria-label={option.native}
            title={option.native}
            onClick={() => select(option.code)}
            className={`min-h-10 min-w-10 rounded-full px-2.5 text-sm font-bold transition-colors ${active ? 'bg-brand text-on-brand' : 'text-ink hover:bg-brand-soft'}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
