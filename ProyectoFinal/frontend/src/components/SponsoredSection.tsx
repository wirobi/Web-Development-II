import { fetchApprovedAds } from '../api/ads';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { useFetch } from '../hooks/useFetch';
import { NewsImage } from './NewsImage';
import { InfoBadge } from './Badge';

export function SponsoredSection() {
  const { user } = useAuth();
  const { t, content, contentLang } = useI18n();
  const { data } = useFetch(fetchApprovedAds);
  // El plan Max incluye la portada sin contenido patrocinado.
  if (user?.adFree || !data || data.length === 0) return null;

  return (
    <section aria-labelledby="patrocinado" className="mt-12">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="patrocinado" className="font-serif text-2xl font-bold text-ink">
          {t('sponsored.title')}
        </h2>
        <p className="text-xs text-ink-soft">{t('sponsored.note')}</p>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.map((ad) => (
          <article key={ad.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
            {ad.imageUrl && <NewsImage src={ad.imageUrl} className="h-36 w-full" />}
            <div className="flex flex-1 flex-col gap-2 p-4">
              <InfoBadge>{t(`ad.type.${ad.type}` as const)}</InfoBadge>
              <h3 lang={contentLang(ad.english)} className="font-serif text-lg font-bold text-ink">{content(ad.title, ad.english?.title)}</h3>
              <p lang={contentLang(ad.english)} className="text-sm text-ink-soft">{content(ad.content, ad.english?.content)}</p>
              <p className="mt-auto text-xs text-ink-soft">{t('sponsored.by', { name: ad.advertiserName })}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
