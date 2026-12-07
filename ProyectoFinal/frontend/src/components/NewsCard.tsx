import { Link } from 'react-router';
import type { News } from '../types';
import { useI18n } from '../i18n/useI18n';
import { excerpt, formatDate } from '../utils/format';
import { CategoryBadge } from './Badge';
import { NewsImage } from './NewsImage';
import { SaveButton } from './SaveButton';

const sameDay = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export function NewsCard({ news, index = 0 }: { news: News; index?: number }) {
  const { t } = useI18n();
  const place = news.locationName;
  const imageFit = news.imageUrl?.includes('/Person_holding_the_OpenAI_icon.jpg/') ? 'contain' : 'cover';
  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      className="rise-in group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition duration-300 focus-within:shadow-lg hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative overflow-hidden">
        <NewsImage src={news.imageUrl} fit={imageFit} priority={index === 0} className="h-44 w-full transition-transform duration-500 group-hover:scale-105" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/55 to-transparent" />
        <SaveButton news={news} className="absolute right-2 top-2 shadow-md" />
        <div className="absolute bottom-2 left-3 flex items-center gap-2">
          <span><CategoryBadge slug={news.categorySlug} name={news.categoryName} /></span>
          {sameDay(news.createdAt) && <span className="rounded bg-hero-breaking px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white">{t('news.today')}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <span aria-hidden="true" className="h-1 w-10 rounded-full bg-hero-breaking transition-all duration-300 group-hover:w-20" />
        <h3 className="font-serif text-xl font-bold leading-snug text-ink">
          <Link to={`/noticias/${news.id}`} className="hover:text-brand">
            {news.title}
          </Link>
        </h3>
        <p className="text-sm text-ink-soft">{excerpt(news.content)}</p>
        <p className="mt-auto text-xs text-ink-soft">
          {formatDate(news.createdAt)}
          {place && <> · <span>{place}</span></>}
        </p>
      </div>
    </article>
  );
}
