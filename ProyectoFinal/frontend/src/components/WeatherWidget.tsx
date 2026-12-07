import { fetchWeather } from '../api/external';
import { WEATHER_PLACE } from '../config';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import { Skeleton } from './Skeleton';
import { WeatherIcon, weatherKind } from './WeatherIcon';

export function WeatherWidget() {
  const { data, loading, error, reload } = useFetch(fetchWeather);
  const { t } = useI18n();

  return (
    <section aria-label={t('weather.label')} className="rounded-xl bg-hero-tile p-4 sm:p-5 text-white">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-white/80">{t('weather.title')}</h2>
      {loading && (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-9 w-24 bg-white/25" />
          <Skeleton className="h-4 w-32 bg-white/25" />
        </div>
      )}
      {error && !loading && (
        <div role="alert" className="mt-3 text-sm">
          <p>{t('err.weather')}</p>
          <button onClick={reload} className="mt-2 min-h-11 rounded-lg border border-white/60 px-4 font-semibold hover:bg-white/15">
            {t('common.retry')}
          </button>
        </div>
      )}
      {data && !loading && !error && (
        <div className="mt-2 flex items-center justify-between gap-3">
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-bold">{Math.round(data.temperature)}°C</p>
            <p className="text-sm">{t(weatherKind(data.code).label)} · {t('weather.wind', { speed: Math.round(data.windSpeed) })}</p>
            <p className="mt-1 text-xs text-white/80">{WEATHER_PLACE.name}</p>
          </div>
          <WeatherIcon kind={weatherKind(data.code).kind} className="size-14 shrink-0" />
        </div>
      )}
    </section>
  );
}
