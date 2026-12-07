import { Link } from 'react-router';
import { Alert } from '../components/Alert';
import { Button, buttonClasses } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { NewsCard } from '../components/NewsCard';
import { Skeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useSaved } from '../context/SavedContext';
import { useI18n } from '../i18n/useI18n';

export default function SavedPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { news, loading, error, limit, reload } = useSaved();
  const locked = limit === 0;
  const quota = limit === null ? t('saved.unlimited') : t('saved.of', { count: news?.length ?? 0, limit });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold text-ink">{t('saved.title')}</h1>
        {!locked && (
          <p className="mt-1 text-ink-soft">
            {t('saved.quota', { plan: user?.planName ?? '', quota })}
          </p>
        )}
      </header>

      {locked && (
        <EmptyState title={t('saved.locked_title')}>
          {t('saved.locked_text')}
          <div className="mt-4">
            <Link to="/" className={buttonClasses('secondary')}>
              {t('saved.to_news')}
            </Link>
          </div>
        </EmptyState>
      )}
      {!locked && loading && <Skeleton className="h-64" />}
      {!locked && error && !loading && (
        <div className="space-y-3">
          <Alert tone="error" title={t('saved.load_error')}>
            {error}
          </Alert>
          <Button variant="secondary" onClick={reload}>
            {t('common.retry')}
          </Button>
        </div>
      )}
      {!locked && news && news.length === 0 && !loading && (
        <EmptyState title={t('saved.empty_title')}>{t('saved.empty_text')}</EmptyState>
      )}
      {!locked && news && news.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {news.map((item, index) => (
            <NewsCard key={item.id} news={item} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
