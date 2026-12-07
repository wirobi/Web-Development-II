import { useState, type FormEvent } from 'react';
import { createAd, fetchMyAds, fetchPackages } from '../api/ads';
import { Alert } from '../components/Alert';
import { InfoBadge, StatusBadge } from '../components/Badge';
import { Button, buttonClasses } from '../components/Button';
import { CardFields, EMPTY_CARD, validateCard } from '../components/CardFields';
import { EmptyState } from '../components/EmptyState';
import { ErrorSummary } from '../components/ErrorSummary';
import { fieldId, SelectField, TextAreaField, TextField } from '../components/Field';
import { NewsImage } from '../components/NewsImage';
import { Skeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import type { AdType } from '../types';
import { formatDateTime, formatMoney } from '../utils/format';
import { EMPTY_ERRORS, toFormErrors, type FormErrors } from '../utils/forms';
import { waitAtLeast } from '../utils/wait';

const TYPES: AdType[] = ['ficha', 'anuncio', 'publirreportaje'];

const EMPTY_FORM = { type: 'anuncio' as AdType, title: '', content: '', imageUrl: '' };

const RECOMMENDED_PACKAGE = 'Estándar';

export default function AdvertiserPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const { t, tOr } = useI18n();
  const packages = useFetch(fetchPackages);
  const myAds = useFetch(fetchMyAds);

  const [packageId, setPackageId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);
  const [card, setCard] = useState(EMPTY_CARD);
  const [declined, setDeclined] = useState(0);

  const chosenPackage = packages.data?.find((pack) => pack.id === packageId) ?? null;

  const set = (field: keyof typeof EMPTY_FORM) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const fields: Record<string, string> = {};
    if (packageId === null) fields['packageId'] = t('val.package');
    if (form.title.trim().length < 3) fields['title'] = t('val.title3');
    if (form.content.trim().length < 10) fields['content'] = t('val.content10');
    Object.assign(fields, validateCard(card, t));
    if (Object.keys(fields).length > 0 || packageId === null) {
      setErrors({ fields, general: null });
      return;
    }
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      await waitAtLeast(
        createAd({ packageId, type: form.type, title: form.title, content: form.content, imageUrl: form.imageUrl.trim() || null, card }),
        900,
      );
      setForm(EMPTY_FORM);
      setCard(EMPTY_CARD);
      setPackageId(null);
      notify({ tone: 'success', title: t('adv.sent_title'), message: t('adv.sent_msg') });
      myAds.reload();
    } catch (error) {
      const parsed = toFormErrors(error);
      setErrors(parsed);
      if (Object.keys(parsed.fields).some((field) => field.startsWith('card'))) setDeclined((count) => count + 1);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header>
        <h1 className="font-serif text-3xl font-bold text-ink">{t('adv.title')}</h1>
        <p className="mt-1 text-ink-soft">{t('adv.intro', { name: user?.name ?? '' })}</p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <ErrorSummary title={t('common.review_data')} errors={errors} />

        <fieldset>
          <legend className="font-serif text-xl font-bold text-ink">{t('adv.step1')}</legend>
          {packages.loading && <Skeleton className="mt-6 h-72" />}
          {packages.error && (
            <Alert tone="error" title={t('adv.packages_error')}>
              {packages.error}
            </Alert>
          )}
          <div className="mt-8 grid items-stretch gap-5 md:grid-cols-3">
            {packages.data?.map((pack, index) => {
              const selected = packageId === pack.id;
              const recommended = pack.name === RECOMMENDED_PACKAGE;
              const featured = packageId === null ? recommended : selected;
              const name = tOr(`package.name.${pack.name}`, pack.name);
              const features = [
                t('adv.pkg_feat_visible', { days: pack.durationDays }),
                t('adv.pkg_feat_review'),
                t('adv.pkg_feat_refund'),
              ];
              return (
                <label
                  key={pack.id}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className={`rise-in relative flex cursor-pointer flex-col rounded-2xl border p-6 transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl motion-safe:focus-within:-translate-y-1 focus-within:shadow-xl has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2 ${
                    featured
                      ? 'border-transparent bg-linear-to-b from-hero-tile to-hero-to text-hero-on shadow-xl md:-my-3 md:py-9'
                      : 'border-line bg-surface hover:border-brand/60 focus-within:border-brand/60'
                  }`}
                >
                  <input
                    id={index === 0 ? fieldId('packageId') : undefined}
                    type="radio"
                    name="package"
                    checked={selected}
                    onChange={() => setPackageId(pack.id)}
                    className="sr-only"
                  />
                  {(recommended || selected) && (
                    <span className={`absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${featured ? 'bg-white text-brand-strong shadow' : 'bg-brand text-on-brand'}`}>
                      {selected ? t('adv.pkg_selected') : t('plans.recommended')}
                    </span>
                  )}
                  <span className="flex items-baseline gap-1">
                    <span className={`font-serif text-4xl font-bold tabular-nums ${featured ? '' : 'text-ink'}`}>{formatMoney(pack.price)}</span>
                    <span className={`whitespace-nowrap text-sm ${featured ? 'text-hero-on/80' : 'text-ink-soft'}`}>{t('adv.pkg_per', { days: pack.durationDays })}</span>
                  </span>
                  <span className={`mt-4 font-serif text-2xl font-bold ${featured ? '' : 'text-ink'}`}>{name}</span>
                  <span className={`mt-1 min-h-10 text-sm ${featured ? 'text-hero-on/85' : 'text-ink-soft'}`}>{tOr(`package.desc.${pack.name}`, pack.description)}</span>
                  <ul className={`mt-6 flex-1 space-y-3 border-t pt-6 text-sm ${featured ? 'border-white/20' : 'border-line'}`}>
                    {features.map((feature) => (
                      <li key={feature} className={`flex gap-3 ${featured ? '' : 'text-ink'}`}>
                        <svg viewBox="0 0 24 24" className={`size-5 shrink-0 ${featured ? 'text-hero-on' : 'text-success'}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <span
                    aria-hidden="true"
                    className={`${buttonClasses(featured ? 'secondary' : selected ? 'primary' : 'secondary')} mt-6 w-full ${featured ? 'border-transparent' : ''}`}
                  >
                    {selected ? (
                      <>
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        {t('adv.pkg_selected')}
                      </>
                    ) : (
                      t('adv.pkg_choose', { name })
                    )}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.fields['packageId'] && <p className="mt-3 text-sm text-danger">{errors.fields['packageId']}</p>}
        </fieldset>

        <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <h2 className="font-serif text-xl font-bold text-ink">{t('adv.step2')}</h2>
          <SelectField name="type" label={t('adv.type')} value={form.type} onChange={set('type')} error={errors.fields['type']}>
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`ad.type.${type}` as const)}
              </option>
            ))}
          </SelectField>
          <TextField name="title" label={t('adv.title_field')} value={form.title} onChange={set('title')} error={errors.fields['title']} maxLength={150} />
          <TextAreaField name="content" label={t('adv.content')} value={form.content} onChange={set('content')} error={errors.fields['content']} />
          <TextField name="imageUrl" label={t('adv.image')} type="url" value={form.imageUrl} onChange={set('imageUrl')} error={errors.fields['imageUrl']} hint={t('adv.image_hint')} />
          {form.imageUrl.trim() && <NewsImage src={form.imageUrl.trim()} className="h-32 w-full max-w-xs rounded-lg" />}
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <section key={declined} className={`space-y-5 rounded-2xl border border-line bg-surface p-6 ${declined > 0 ? 'shake' : ''}`}>
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-ink">
              <svg viewBox="0 0 24 24" className="size-5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
              {t('adv.step3')}
            </h2>
            <CardFields value={card} onChange={setCard} errors={errors.fields} disabled={sending} />
          </section>

          <aside className="space-y-4 rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="font-serif text-xl font-bold text-ink">{t('card.summary')}</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">{t('adv.summary_package')}</dt>
                <dd className="font-semibold text-ink">{chosenPackage ? tOr(`package.name.${chosenPackage.name}`, chosenPackage.name) : t('adv.summary_none')}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">{t('adv.summary_duration')}</dt>
                <dd className="font-semibold text-ink">{chosenPackage ? t('adv.summary_days', { days: chosenPackage.durationDays }) : '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">{t('adv.type')}</dt>
                <dd className="font-semibold text-ink">{t(`ad.type.${form.type}` as const)}</dd>
              </div>
            </dl>
            <p className="flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-sm text-ink-soft">{t('card.total')}</span>
              <span className="font-serif text-2xl font-bold tabular-nums text-ink">{chosenPackage ? formatMoney(chosenPackage.price) : '—'}</span>
            </p>
            <Button type="submit" loading={sending} loadingLabel={t('card.processing')} className="w-full">
              {chosenPackage ? t('adv.pay_submit', { amount: formatMoney(chosenPackage.price) }) : t('adv.submit')}
            </Button>
            <p className="text-xs text-ink-soft">{t('adv.summary_note')}</p>
          </aside>
        </div>
      </form>

      <section aria-labelledby="mis-anuncios">
        <h2 id="mis-anuncios" className="font-serif text-2xl font-bold text-ink">
          {t('adv.mine')}
        </h2>
        {myAds.loading && <Skeleton className="mt-3 h-32" />}
        {myAds.error && !myAds.loading && (
          <div className="mt-3 space-y-3">
            <Alert tone="error" title={t('adv.mine_error')}>
              {myAds.error}
            </Alert>
            <Button variant="secondary" onClick={myAds.reload}>
              {t('common.retry')}
            </Button>
          </div>
        )}
        {myAds.data && myAds.data.length === 0 && (
          <div className="mt-3">
            <EmptyState title={t('adv.empty_title')}>{t('adv.empty_text')}</EmptyState>
          </div>
        )}
        {myAds.data && myAds.data.length > 0 && (
          <ul className="mt-3 space-y-3">
            {myAds.data.map((ad) => (
              <li key={ad.id} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <InfoBadge>{t(`ad.type.${ad.type}` as const)}</InfoBadge>
                  <StatusBadge status={ad.status} />
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-ink">{ad.title}</h3>
                <p className="text-sm text-ink-soft">
                  {t('adv.meta', { name: tOr(`package.name.${ad.packageName}`, ad.packageName), date: formatDateTime(ad.createdAt) })}
                  {ad.amount !== null && ` · ${formatMoney(ad.amount)}`}
                  {ad.cardLast4 && t('adv.card_last4', { last4: ad.cardLast4 })}
                </p>
                {ad.paymentStatus === 'reembolsado' && (
                  <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-info-bg px-3 py-1 text-xs font-semibold text-info">
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
                    {t('adv.refunded', { amount: formatMoney(ad.amount ?? 0), last4: ad.cardLast4 ?? '' })}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
