import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';
import { fetchCategories, fetchNewsById, saveNews } from '../../api/catalog';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { SelectField, TextAreaField, TextField } from '../../components/Field';
import { NewsImage } from '../../components/NewsImage';
import { Skeleton } from '../../components/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useFetch, type FetchState } from '../../hooks/useFetch';
import { useI18n } from '../../i18n/useI18n';
import type { News } from '../../types';
import { EMPTY_ERRORS, toFormErrors, type FormErrors } from '../../utils/forms';

const LocationPicker = lazy(() => import('../../components/LocationPicker'));

interface FormState {
  title: string;
  content: string;
  imageUrl: string;
  categoryId: string;
  locationName: string;
  keywords: string;
  titleEn: string;
  contentEn: string;
  locationNameEn: string;
  keywordsEn: string;
  point: { latitude: number; longitude: number } | null;
}

const EMPTY: FormState = {
  title: '', content: '', imageUrl: '', categoryId: '', locationName: '', keywords: '', point: null,
  titleEn: '', contentEn: '', locationNameEn: '', keywordsEn: '',
};

const parseKeywords = (value: string) => value.split(',').map((word) => word.trim()).filter(Boolean);

export default function NewsFormPage() {
  const { id } = useParams();
  const editingId = id ? Number(id) : undefined;
  const navigate = useNavigate();
  const { notify } = useToast();
  const { t, content, contentLang } = useI18n();
  const { reload: reloadLatest } = useOutletContext<FetchState<News[]>>();
  const categories = useFetch(fetchCategories);
  const existing = useFetch(async (signal) => (editingId ? fetchNewsById(editingId, signal) : null), [editingId]);

  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const news = existing.data;
    if (!news) return;
    setForm({
      title: news.title,
      content: news.content,
      imageUrl: news.imageUrl ?? '',
      categoryId: String(news.categoryId),
      locationName: news.locationName ?? '',
      keywords: news.keywords.join(', '),
      titleEn: news.english?.title ?? '',
      contentEn: news.english?.content ?? '',
      locationNameEn: news.english?.locationName ?? '',
      keywordsEn: news.english?.keywords?.join(', ') ?? '',
      point: news.latitude !== null && news.longitude !== null ? { latitude: news.latitude, longitude: news.longitude } : null,
    });
  }, [existing.data]);

  const set = (field: keyof FormState) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const fields: Record<string, string> = {};
    if (form.title.trim().length < 5) fields['title'] = t('val.title5');
    if (form.content.trim().length < 20) fields['content'] = t('val.content20');
    if (!form.categoryId) fields['categoryId'] = t('val.category');
    if (!form.point) fields['latitude'] = t('form.map_hint');
    if (!form.imageUrl.trim()) fields['imageUrl'] = t('form.image_hint');
    const english = {
      title: form.titleEn.trim(),
      content: form.contentEn.trim(),
      locationName: form.locationNameEn.trim() || null,
      keywords: form.keywordsEn.trim() ? parseKeywords(form.keywordsEn) : null,
    };
    const keywords = parseKeywords(form.keywords);
    if (english.title.length < 5) fields['english.title'] = t('val.title5');
    if (english.content.length < 20) fields['english.content'] = t('val.content20');
    if (form.locationName.trim() && !english.locationName) fields['english.locationName'] = t('editorial.required');
    if (keywords.length && !english.keywords?.length) fields['english.keywords'] = t('editorial.required');
    if (Object.keys(fields).length > 0) {
      setErrors({ fields, general: null });
      return;
    }
    setErrors(EMPTY_ERRORS);
    setSending(true);
    try {
      await saveNews(
        {
          title: form.title,
          content: form.content,
          imageUrl: form.imageUrl.trim() || null,
          categoryId: Number(form.categoryId),
          latitude: form.point?.latitude ?? null,
          longitude: form.point?.longitude ?? null,
          locationName: form.locationName.trim() || null,
          keywords,
          english,
        },
        editingId,
      );
      reloadLatest();
      notify({ tone: 'success', title: editingId ? t('form.saved_title') : t('form.published_title'), message: editingId ? t('form.saved_msg') : t('form.published_msg') });
      navigate('/admin/noticias');
    } catch (error) {
      setErrors(toFormErrors(error));
    } finally {
      setSending(false);
    }
  };

  if (existing.loading || categories.loading) return <Skeleton className="h-96" />;
  if (existing.error || categories.error) {
    return (
      <Alert tone="error" title={t('form.load_error')}>
        {existing.error ?? categories.error}
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/noticias" className="text-sm font-semibold text-brand hover:underline">
        &larr; {t('form.back')}
      </Link>
      <h2 className="mt-2 font-serif text-2xl font-bold text-ink">{editingId ? t('form.edit') : t('form.new')}</h2>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4 rounded-xl border border-line bg-surface p-6">
        <ErrorSummary title={t('common.review_data')} errors={errors} />
        <TextField name="title" label={t('editorial.spanish_field', { field: t('form.title') })} value={form.title} onChange={set('title')} error={errors.fields['title']} maxLength={200} />
        <SelectField name="categoryId" label={t('form.category')} value={form.categoryId} onChange={set('categoryId')} error={errors.fields['categoryId']}>
          <option value="">{t('form.category_ph')}</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id} lang={contentLang(category.english)}>
              {content(category.name, category.english?.name)}
            </option>
          ))}
        </SelectField>
        <TextAreaField name="content" label={t('editorial.spanish_field', { field: t('form.content') })} value={form.content} onChange={set('content')} error={errors.fields['content']} rows={8} />
        <TextField required name="imageUrl" label={t('form.image')} type="url" value={form.imageUrl} onChange={set('imageUrl')} error={errors.fields['imageUrl']} hint={t('form.image_hint')} />
        {form.imageUrl.trim() && <NewsImage src={form.imageUrl.trim()} className="h-40 w-full max-w-sm rounded-lg" />}
        <TextField name="keywords" label={t('form.keywords')} value={form.keywords} onChange={set('keywords')} error={errors.fields['keywords']} hint={t('form.keywords_hint')} />

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-ink">{t('form.location')}</legend>
          <TextField name="locationName" label={t('form.place')} value={form.locationName} onChange={set('locationName')} error={errors.fields['locationName']} />
          <p className="text-sm text-ink-soft">{t('form.map_hint')}</p>
          <Suspense fallback={<Skeleton className="h-72" />}>
            <LocationPicker value={form.point} onChange={(point) => setForm((current) => ({ ...current, point }))} />
          </Suspense>
          <div className="flex flex-wrap items-center gap-3 text-sm text-ink-soft">
            <span role="status">{form.point ? t('form.coords', { lat: form.point.latitude, lon: form.point.longitude }) : t('form.no_location')}</span>
            {form.point && (
              <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, point: null }))}>
                {t('form.remove_location')}
              </Button>
            )}
          </div>
          {errors.fields['latitude'] && <p className="text-sm text-danger">{errors.fields['latitude']}</p>}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="font-semibold text-ink">{t('editorial.english')}</legend>
          <p className="text-sm text-ink-soft">{t('editorial.english_hint')}</p>
          <TextField required name="english.title" label={t('editorial.english_field', { field: t('form.title') })} value={form.titleEn} onChange={set('titleEn')} error={errors.fields['english.title']} maxLength={200} />
          <TextAreaField required name="english.content" label={t('editorial.english_field', { field: t('form.content') })} value={form.contentEn} onChange={set('contentEn')} error={errors.fields['english.content']} rows={8} />
          <TextField required={parseKeywords(form.keywords).length > 0} name="english.keywords" label={t('editorial.english_field', { field: t('form.keywords') })} value={form.keywordsEn} onChange={set('keywordsEn')} error={errors.fields['english.keywords']} hint={t('form.keywords_hint')} />
          <TextField required={Boolean(form.locationName.trim())} name="english.locationName" label={t('editorial.english_field', { field: t('form.place') })} value={form.locationNameEn} onChange={set('locationNameEn')} error={errors.fields['english.locationName']} maxLength={150} />
        </fieldset>

        <div className="flex gap-3">
          <Button type="submit" loading={sending}>
            {editingId ? t('form.save') : t('form.publish')}
          </Button>
          <Link to="/admin/noticias" className="inline-flex min-h-11 items-center rounded-lg border border-line-input px-5 text-sm font-semibold text-ink hover:bg-brand-soft">
            {t('common.cancel')}
          </Link>
        </div>
      </form>
    </div>
  );
}
