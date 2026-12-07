import { fetchExchange } from '../api/external';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import { formatDateTime, formatMoney } from '../utils/format';
import { Skeleton } from './Skeleton';

export function ExchangeWidget() {
  const { data, loading, error, reload } = useFetch(fetchExchange);
  const { t } = useI18n();

  return (
    <section aria-label={t('exchange.title')} className="rounded-xl border border-white/25 bg-white/15 p-4 sm:p-5 text-white">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-white/80">{t('exchange.title')}</h2>
      {loading && (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-9 w-32 bg-white/25" />
          <Skeleton className="h-4 w-28 bg-white/25" />
        </div>
      )}
      {error && !loading && (
        <div role="alert" className="mt-3 text-sm">
          <p>{t('err.exchange')}</p>
          <button onClick={reload} className="mt-2 min-h-11 rounded-lg border border-white/60 px-4 font-semibold hover:bg-white/15">
            {t('common.retry')}
          </button>
        </div>
      )}
      {data && !loading && !error && (
        <div className="mt-2">
          <p className="font-serif text-3xl sm:text-4xl font-bold">{formatMoney(data.rate, 'CRC')}</p>
          <p className="text-sm">{t('exchange.per')}</p>
          <p className="mt-1 text-xs text-white/80">{t('exchange.updated', { date: formatDateTime(data.updatedAt) })}</p>
        </div>
      )}
    </section>
  );
}
