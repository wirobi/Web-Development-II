import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { fetchNewsById } from '../api/catalog';
import { Alert } from '../components/Alert';
import { CategoryBadge } from '../components/Badge';
import { buttonClasses } from '../components/Button';
import { NewsImage } from '../components/NewsImage';
import { SaveButton } from '../components/SaveButton';
import { Skeleton } from '../components/Skeleton';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import { formatDate } from '../utils/format';

const MapView = lazy(() => import('../components/MapView'));

export default function NewsDetailPage() {
  const { id } = useParams();
  const { t, content, contentLang } = useI18n();
  const { data: news, loading, error, reload } = useFetch((signal) => fetchNewsById(Number(id), signal), [id]);

  if (loading) return <Skeleton className="mx-auto h-96 max-w-3xl" />;
  if (error || !news) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Alert tone="error" title={t('news.load_error')}>
          {error ?? t('news.not_found')}
        </Alert>
        <div className="flex gap-3">
          <button onClick={reload} className={buttonClasses('secondary')}>
            {t('common.retry')}
          </button>
          <Link to="/" className={buttonClasses('primary')}>
            {t('common.back_home')}
          </Link>
        </div>
      </div>
    );
  }

  const title = content(news.title, news.english?.title);
  const place = content(news.locationName, news.english?.locationName);
  const keywords = content(news.keywords, news.english?.keywords);

  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/" className="text-sm font-semibold text-brand hover:underline">
        &larr; {t('news.back')}
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span lang={contentLang(news.categoryNameEn)}><CategoryBadge slug={news.categorySlug} name={content(news.categoryName, news.categoryNameEn)} /></span>
        <span className="text-sm text-ink-soft">
          {t('news.by', { date: formatDate(news.createdAt), author: news.authorName })}
        </span>
        <SaveButton news={news} showLabel className="ml-auto" />
      </div>
      <h1 lang={contentLang(news.english)} className="mt-3 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">{title}</h1>
      {news.imageUrl && <NewsImage src={news.imageUrl} fit="contain" className="mt-6 h-64 w-full rounded-xl sm:h-[28rem]" />}

      <div lang={contentLang(news.english)} className="mt-6 space-y-4 text-lg leading-relaxed text-ink">
        {content(news.content, news.english?.content).split(/\n+/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {keywords.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label={t('news.keywords')}>
          {keywords.map((keyword) => (
            <li key={keyword} lang={contentLang(news.english?.keywords)}>
              <Link to={`/?q=${encodeURIComponent(keyword)}`} className="inline-flex min-h-11 items-center rounded-full border border-line-input px-4 text-sm text-ink hover:bg-brand-soft">
                #{keyword}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {news.latitude !== null && news.longitude !== null && (
        <section className="mt-8" aria-labelledby="ubicacion">
          <h2 id="ubicacion" className="font-serif text-xl font-bold text-ink">
            {place ? t('news.where_named', { place }) : t('news.where')}
          </h2>
          <div className="mt-3">
            <Suspense fallback={<Skeleton className="h-72" />}>
              <MapView latitude={news.latitude} longitude={news.longitude} label={place ?? title} />
            </Suspense>
          </div>
        </section>
      )}
    </article>
  );
}
