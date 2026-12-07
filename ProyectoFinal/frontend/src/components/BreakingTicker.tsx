import { Link } from 'react-router';
import type { News } from '../types';
import { MARQUEE_SPEED, useMarqueeDuration } from '../hooks/useMarqueeDuration';
import { getLocale } from '../i18n';
import { useI18n } from '../i18n/useI18n';

export function BreakingTicker({ news }: { news: News[] | null }) {
  const { t, lang, content, contentLang } = useI18n();
  const today = new Intl.DateTimeFormat(getLocale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const items = (news ?? []).slice(0, 8);
  const track = useMarqueeDuration<HTMLUListElement>(MARQUEE_SPEED.headlines, [items.length, lang]);
  if (items.length === 0) return null;

  return (
    <div role="region" aria-label={t('ticker.label')} className="border-b border-white/10 bg-hero-from text-hero-on">
      <div className="mx-auto flex max-w-[1680px] items-stretch lg:px-10">
        <p className="flex shrink-0 items-center gap-2 bg-hero-breaking px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-white sm:px-4">
          <span aria-hidden="true" className="live-dot size-2 rounded-full bg-white" />
          {t('ticker.label')}
        </p>
        <div className="breaking__window relative min-w-0 flex-1 overflow-hidden">
          <ul ref={track} className="breaking__track flex w-max items-center">
            {/* La segunda copia solo sirve para el bucle visual: se oculta a lectores de pantalla y al foco. */}
            {[...items, ...items].map((n, i) => (
              <li key={`${n.id}-${i}`} aria-hidden={i >= items.length || undefined} className="flex items-center whitespace-nowrap">
                <Link to={`/noticias/${n.id}`} lang={contentLang(n.english)} tabIndex={i >= items.length ? -1 : undefined} className="px-4 py-2 text-sm font-medium hover:text-white/80">
                  {content(n.title, n.english?.title)}
                </Link>
                <span aria-hidden="true" className="text-hero-breaking">◆</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="hidden shrink-0 items-center px-4 text-xs font-semibold text-hero-on/80 md:flex"><span className="inline-block first-letter:uppercase">{today}</span></p>
      </div>
    </div>
  );
}
