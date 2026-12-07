import { useState } from 'react';
import { fetchPendingAds, reviewAd } from '../../api/ads';
import { errorMessage } from '../../api/client';
import { Alert } from '../../components/Alert';
import { InfoBadge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { NewsImage } from '../../components/NewsImage';
import { Skeleton } from '../../components/Skeleton';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { useFetch } from '../../hooks/useFetch';
import { useI18n } from '../../i18n/useI18n';
import type { Ad } from '../../types';
import { formatDateTime, formatMoney } from '../../utils/format';

export default function AdminAdsPage() {
  const { data, loading, error, reload } = useFetch(fetchPendingAds);
  const { notify } = useToast();
  const { t, tOr, content, contentLang } = useI18n();
  const [rejecting, setRejecting] = useState<Ad | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const review = async (id: number, status: 'aprobada' | 'rechazada') => {
    setBusyId(id);
    setActionError(null);
    try {
      await reviewAd(id, status);
      notify(status === 'aprobada'
        ? { tone: 'success', title: t('adm_ads.approved_title'), message: t('adm_ads.approved_msg') }
        : { tone: 'info', title: t('adm_ads.rejected_title'), message: t('adm_ads.rejected_msg') });
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusyId(null);
      setRejecting(null);
    }
  };

  return (
    <section aria-labelledby="titulo-pauta">
      <h2 id="titulo-pauta" className="font-serif text-2xl font-bold text-ink">
        {t('adm_ads.title')}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{t('adm_ads.note')}</p>

      {actionError && (
        <div className="mt-4">
          <Alert tone="error" title={t('adm_ads.review_error')}>
            {actionError}
          </Alert>
        </div>
      )}
      {loading && <Skeleton className="mt-4 h-40" />}
      {error && !loading && (
        <div className="mt-4 space-y-3">
          <Alert tone="error" title={t('adm_ads.load_error')}>
            {error}
          </Alert>
          <Button variant="secondary" onClick={reload}>
            {t('common.retry')}
          </Button>
        </div>
      )}
      {data && data.length === 0 && (
        <div className="mt-4">
          <EmptyState title={t('adm_ads.empty_title')}>{t('adm_ads.empty_text')}</EmptyState>
        </div>
      )}
      {data && data.length > 0 && (
        <ul className="mt-4 space-y-4">
          {data.map((ad) => (
            <li key={ad.id} className={`grid gap-4 rounded-xl border border-line bg-surface p-4 ${ad.imageUrl ? 'md:grid-cols-[12rem_1fr]' : ''}`}>
              {ad.imageUrl && <NewsImage src={ad.imageUrl} className="h-32 w-full rounded-lg" />}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <InfoBadge>{t(`ad.type.${ad.type}` as const)}</InfoBadge>
                  <span className="text-xs text-ink-soft">
                    {ad.advertiserName} · {formatDateTime(ad.createdAt)}
                  </span>
                </div>
                <h3 lang={contentLang(ad.english)} className="mt-2 font-serif text-lg font-bold text-ink">{content(ad.title, ad.english?.title)}</h3>
                <p lang={contentLang(ad.english)} className="mt-1 text-sm text-ink-soft">{content(ad.content, ad.english?.content)}</p>
                <p className="mt-2 text-xs text-ink-soft">
                  {t('adm_ads.meta', { name: tOr(`package.name.${ad.packageName}`, ad.packageName), days: ad.durationDays })}
                  {ad.amount !== null && t('adm_ads.paid', { amount: formatMoney(ad.amount) })}
                  {ad.cardLast4 && t('adm_ads.card', { last4: ad.cardLast4 })}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button loading={busyId === ad.id} disabled={busyId !== null} onClick={() => review(ad.id, 'aprobada')}>
                    {t('adm_ads.approve')}
                  </Button>
                  <Button variant="danger" disabled={busyId !== null} onClick={() => setRejecting(ad)}>
                    {t('adm_ads.reject')}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={rejecting !== null}
        title={t('adm_ads.confirm_title')}
        message={rejecting ? t('adm_ads.confirm_msg', { title: content(rejecting.title, rejecting.english?.title) }) : ''}
        confirmLabel={t('adm_ads.reject')}
        loading={busyId !== null}
        onConfirm={() => rejecting && review(rejecting.id, 'rechazada')}
        onCancel={() => setRejecting(null)}
      />
    </section>
  );
}
