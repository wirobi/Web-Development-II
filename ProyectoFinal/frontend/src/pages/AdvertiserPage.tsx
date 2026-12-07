import { useState, type FormEvent } from 'react';
import { createAd, fetchMyAds, fetchPackages } from '../api/ads';
import { Alert } from '../components/Alert';
import { InfoBadge, StatusBadge } from '../components/Badge';
import { Button } from '../components/Button';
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

const TYPES: AdType[] = ['ficha', 'anuncio', 'publirreportaje'];

const EMPTY_FORM = {
  type: 'anuncio' as AdType, title: '', content: '', titleEn: '', contentEn: '',
  imageUrl: '', holder: '', number: '', expiry: '', cvv: '',
};

export default function AdvertiserPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const { t, tOr, content, contentLang } = useI18n();
  const packages = useFetch(fetchPackages);
  const myAds = useFetch(fetchMyAds);

  const [packageId, setPackageId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);

  const set = (field: keyof typeof EMPTY_FORM) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    // Validación previa para dar respuesta inmediata; el servidor repite las mismas reglas.
    const fields: Record<string, string> = {};
    if (packageId === null) fields['packageId'] = t('val.package');
    if (form.title.trim().length < 3) fields['title'] = t('val.title3');
    if (form.content.trim().length < 10) fields['content'] = t('val.content10');
    const english = { title: form.titleEn.trim(), content: form.contentEn.trim() };
    if (english.title.length < 3) fields['english.title'] = t('val.title3');
    if (english.content.length < 10) fields['english.content'] = t('val.content10');
    if (form.holder.trim().length < 2) fields['holder'] = t('val.holder');
    if (!/^\d{16}$/.test(form.number.replace(/[\s-]/g, ''))) fields['number'] = t('val.card');
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) fields['expiry'] = t('val.expiry');
    if (!/^\d{3}$/.test(form.cvv)) fields['cvv'] = t('val.cvv');
    if (Object.keys(fields).length > 0 || packageId === null) {
      setErrors({ fields, general: null });
      return;
    }
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      await createAd({
        packageId,
        type: form.type,
        title: form.title,
        content: form.content,
        english,
        imageUrl: form.imageUrl.trim() || null,
        card: { holder: form.holder, number: form.number, expiry: form.expiry, cvv: form.cvv },
      });
      setForm(EMPTY_FORM);
      setPackageId(null);
      notify({ tone: 'success', title: t('adv.sent_title'), message: t('adv.sent_msg') });
      myAds.reload();
    } catch (error) {
      const parsed = toFormErrors(error);
      const fieldsFlat = Object.fromEntries(Object.entries(parsed.fields).map(([key, value]) => [key.replace('card.', ''), value]));
      setErrors({ fields: fieldsFlat, general: parsed.general });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <h1 className="font-serif text-3xl font-bold text-ink">{t('adv.title')}</h1>
        <p className="mt-1 text-ink-soft">{t('adv.intro', { name: user?.name ?? '' })}</p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <ErrorSummary title={t('common.review_data')} errors={errors} />

        <fieldset className="rounded-xl border border-line bg-surface p-6">
          <legend className="px-1 font-serif text-xl font-bold text-ink">{t('adv.step1')}</legend>
          {packages.loading && <Skeleton className="mt-2 h-24" />}
          {packages.error && (
            <Alert tone="error" title={t('adv.packages_error')}>
              {packages.error}
            </Alert>
          )}
          <div className="mt-2 grid gap-3 md:grid-cols-3">
            {packages.data?.map((pack, index) => (
              <label key={pack.id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${packageId === pack.id ? 'border-brand bg-brand-soft' : 'border-line-input'}`}>
                <input id={index === 0 ? fieldId('packageId') : undefined} type="radio" name="package" checked={packageId === pack.id} onChange={() => setPackageId(pack.id)} className="mt-1 accent-[var(--gn-brand)]" />
                <span>
                  <span className="block font-semibold text-ink">{tOr(`package.name.${pack.name}`, pack.name)}</span>
                  <span className="block font-serif text-lg font-bold text-brand">{formatMoney(pack.price)}</span>
                  <span className="block text-sm text-ink-soft">
                    {t('adv.days', { days: pack.durationDays, desc: tOr(`package.desc.${pack.name}`, pack.description) })}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.fields['packageId'] && <p className="mt-2 text-sm text-danger">{errors.fields['packageId']}</p>}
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
          <TextField name="title" label={t('editorial.spanish_field', { field: t('adv.title_field') })} value={form.title} onChange={set('title')} error={errors.fields['title']} maxLength={150} />
          <TextAreaField name="content" label={t('editorial.spanish_field', { field: t('adv.content') })} value={form.content} onChange={set('content')} error={errors.fields['content']} />
          <fieldset className="space-y-3">
            <legend className="font-semibold text-ink">{t('editorial.english')}</legend>
            <p className="text-sm text-ink-soft">{t('editorial.english_hint')}</p>
            <TextField required name="english.title" label={t('editorial.english_field', { field: t('adv.title_field') })} value={form.titleEn} onChange={set('titleEn')} error={errors.fields['english.title']} maxLength={150} />
            <TextAreaField required name="english.content" label={t('editorial.english_field', { field: t('adv.content') })} value={form.contentEn} onChange={set('contentEn')} error={errors.fields['english.content']} />
          </fieldset>
          <TextField name="imageUrl" label={t('adv.image')} type="url" value={form.imageUrl} onChange={set('imageUrl')} error={errors.fields['imageUrl']} hint={t('adv.image_hint')} />
          {form.imageUrl.trim() && <NewsImage src={form.imageUrl.trim()} className="h-32 w-full max-w-xs rounded-lg" />}
        </section>

        <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <h2 className="font-serif text-xl font-bold text-ink">{t('adv.step3')}</h2>
          <Alert tone="warning" title={t('adv.sim_title')}>
            {t('adv.sim_text')}
          </Alert>
          <TextField name="holder" label={t('adv.holder')} autoComplete="off" value={form.holder} onChange={set('holder')} error={errors.fields['holder']} />
          <TextField name="number" label={t('adv.number')} inputMode="numeric" autoComplete="off" placeholder="4111 1111 1111 1111" maxLength={19} value={form.number} onChange={set('number')} error={errors.fields['number']} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="expiry" label={t('adv.expiry')} autoComplete="off" placeholder="12/30" maxLength={5} value={form.expiry} onChange={set('expiry')} error={errors.fields['expiry']} />
            <TextField name="cvv" label={t('adv.cvv')} inputMode="numeric" autoComplete="off" maxLength={3} value={form.cvv} onChange={set('cvv')} error={errors.fields['cvv']} />
          </div>
        </section>

        <Button type="submit" loading={sending}>
          {t('adv.submit')}
        </Button>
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
                <h3 lang={contentLang(ad.english)} className="mt-2 font-serif text-lg font-bold text-ink">{content(ad.title, ad.english?.title)}</h3>
                <p className="text-sm text-ink-soft">
                  {t('adv.meta', { name: tOr(`package.name.${ad.packageName}`, ad.packageName), date: formatDateTime(ad.createdAt) })}
                  {ad.amount !== null && ` · ${formatMoney(ad.amount)}`}
                  {ad.cardLast4 && t('adv.card_last4', { last4: ad.cardLast4 })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
