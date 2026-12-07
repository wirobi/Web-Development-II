import { fetchApprovedAds } from '../api/ads';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { useFetch } from '../hooks/useFetch';
import { NewsImage } from './NewsImage';
import { InfoBadge } from './Badge';
import { excerpt } from '../utils/format';

export function SponsoredSection() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { data } = useFetch(fetchApprovedAds);
  if (user?.adFree || !data || data.length === 0) return null;

  return (
    <section aria-labelledby="patrocinado" className="mt-12">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="patrocinado" className="font-serif text-2xl font-bold text-ink">
          {t('sponsored.title')}
        </h2>
        <p className="text-xs text-ink-soft">{t('sponsored.note')}</p>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {data.map((ad, index) => (
          <article
            key={ad.id}
            style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
            className="rise-in group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative overflow-hidden">
              <NewsImage src={ad.imageUrl} className="h-44 w-full transition-transform duration-500 group-hover:scale-105" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/55 to-transparent" />
              <div className="absolute bottom-2 left-3">
                <InfoBadge>{t(`ad.type.${ad.type}` as const)}</InfoBadge>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <span aria-hidden="true" className="h-1 w-10 rounded-full bg-hero-breaking transition-all duration-300 group-hover:w-20" />
              <h3 className="font-serif text-xl font-bold leading-snug text-ink">{ad.title}</h3>
              <p className="text-sm text-ink-soft">{excerpt(ad.content)}</p>
              <p className="mt-auto text-xs text-ink-soft">{t('sponsored.by', { name: ad.advertiserName })}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
