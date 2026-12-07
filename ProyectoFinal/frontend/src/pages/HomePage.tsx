import { useEffect, useState, type FormEvent } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import { fetchCategories, fetchNews } from '../api/catalog';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { ExchangeWidget } from '../components/ExchangeWidget';
import { NewsCard } from '../components/NewsCard';
import { GlobiSeat } from '../components/Globi';
import { NewsTicker } from '../components/NewsTicker';
import { NewsCardSkeleton } from '../components/Skeleton';
import { SponsoredSection } from '../components/SponsoredSection';
import { WeatherWidget } from '../components/WeatherWidget';
import { useFetch, type FetchState } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import { formatDate } from '../utils/format';
import type { News } from '../types';

function BreakingCard({ latest }: { latest: News | undefined }) {
  const { t, content, contentLang } = useI18n();
  return (
    <section aria-label={t('home.breaking')} className="flex flex-col justify-between rounded-xl bg-hero-breaking p-4 text-white sm:col-span-2 sm:p-5 md:col-span-1">
      <p className="text-xs font-bold uppercase tracking-wide">{t('home.breaking')}</p>
      {latest ? (
        <div className="mt-2">
          <Link to={`/noticias/${latest.id}`} lang={contentLang(latest.english)} className="font-serif text-lg font-bold leading-snug sm:text-xl hover:underline">
            {content(latest.title, latest.english?.title)}
          </Link>
          <p className="mt-1 text-xs text-white/85">{formatDate(latest.createdAt)}</p>
        </div>
      ) : (
        <p className="mt-2 text-sm">{t('home.no_news')}</p>
      )}
    </section>
  );
}

const chip = (active: boolean) =>
  `min-h-11 rounded-full border px-4 text-sm font-medium ${
    active ? 'border-brand bg-brand text-on-brand' : 'border-line-input bg-surface text-ink hover:bg-brand-soft'
  }`;

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const { t, content, contentLang } = useI18n();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const filtered = Boolean(q || category);
  const latest = useOutletContext<FetchState<News[]>>();
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);

  const categories = useFetch(fetchCategories);
  const results = useFetch(
    (signal) => filtered ? fetchNews({ ...(q && { q }), ...(category && { category }) }, signal) : Promise.resolve(null),
    [q, category],
  );
  const news = filtered ? results : latest;

  // Los filtros viven en la URL para poder compartir la búsqueda y volver con el botón atrás.
  const update = (next: { q?: string; category?: string }) => {
    const merged = { q, category, ...next };
    const clean: Record<string, string> = {};
    if (merged.q) clean['q'] = merged.q;
    if (merged.category) clean['category'] = merged.category;
    setParams(clean);
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    update({ q: search.trim() });
  };

  const clear = () => {
    setSearch('');
    setParams({});
  };

  const items = news.loading || news.error ? null : news.data;

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-hero-from to-hero-to p-5 text-hero-on sm:p-8 lg:p-10 2xl:p-14">
        <NewsTicker news={latest.data} />
        <div className="relative">
          <h1 className="max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl 2xl:max-w-4xl 2xl:text-6xl">{t('home.hero_title')}</h1>
          <p className="mt-2 max-w-xl text-hero-on/85 2xl:max-w-2xl 2xl:text-lg">{t('home.hero_text')}</p>
          <form onSubmit={handleSearch} role="search" className="mt-5 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <label htmlFor="buscar" className="sr-only">
              {t('home.search_label')}
            </label>
            <input
              id="buscar"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('home.search_placeholder')}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-white/30 bg-white px-4 text-base text-slate-900 placeholder:text-slate-500"
            />
            <Button type="submit" className="bg-hero-breaking text-white hover:bg-hero-breaking/90">
              {t('home.search_btn')}
            </Button>
          </form>
        </div>
        <div className="relative mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:mt-8">
          <BreakingCard latest={latest.data?.[0]} />
          <WeatherWidget />
          <ExchangeWidget />
        </div>
      </div>

      <section aria-labelledby="noticias" className="mt-10">
        <div className="relative pb-6">
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 rounded-full bg-linear-to-r from-hero-breaking via-hero-breaking/40 to-transparent" />
          <GlobiSeat />
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-8 w-1.5 rounded-full bg-hero-breaking" />
          <h2 id="noticias" className="font-serif text-3xl font-bold tracking-tight text-ink">
            {filtered ? t('home.results') : t('home.latest')}
          </h2>
          {!filtered && (
            <span className="flex items-center gap-1.5 rounded-full bg-hero-breaking px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <span aria-hidden="true" className="live-dot size-1.5 rounded-full bg-white" />
              {t('home.live')}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('home.filter_by')}>
          <button type="button" aria-pressed={!category} onClick={() => update({ category: '' })} className={chip(!category)}>
            {t('home.all')}
          </button>
          {categories.data?.map((item) => (
            <button key={item.id} type="button" aria-pressed={category === item.slug} onClick={() => update({ category: item.slug })} className={chip(category === item.slug)}>
              <span lang={contentLang(item.english)}>{content(item.name, item.english?.name)}</span>
            </button>
          ))}
        </div>
        </div>

        <div className="mt-6">
          {news.loading && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {[1, 2, 3].map((n) => (
                <NewsCardSkeleton key={n} />
              ))}
            </div>
          )}
          {news.error && !news.loading && (
            <div className="space-y-3">
              <Alert tone="error" title={t('home.load_error')}>
                {news.error}
              </Alert>
              <Button variant="secondary" onClick={news.reload}>
                {t('common.retry')}
              </Button>
            </div>
          )}
          {items && items.length === 0 && (
            <EmptyState title={t('home.empty_title')}>
              {t('home.empty_text')}{' '}
              <button type="button" onClick={clear} className="font-semibold text-brand hover:underline">
                {t('home.clear')}
              </button>
            </EmptyState>
          )}
          {items && items.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {items.map((item, i) => (
                <NewsCard key={item.id} news={item} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      <SponsoredSection />
    </div>
  );
}
