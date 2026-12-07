import { useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router';
import { deleteCategory, fetchCategories, saveCategory } from '../../api/catalog';
import { errorMessage } from '../../api/client';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { ErrorSummary } from '../../components/ErrorSummary';
import { TextAreaField, TextField } from '../../components/Field';
import { Skeleton } from '../../components/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useFetch, type FetchState } from '../../hooks/useFetch';
import { useI18n } from '../../i18n/useI18n';
import type { Category, News } from '../../types';
import { EMPTY_ERRORS, toFormErrors, type FormErrors } from '../../utils/forms';

export default function AdminCategoriesPage() {
  const { data, loading, error, reload } = useFetch(fetchCategories);
  const { reload: reloadLatest } = useOutletContext<FetchState<News[]>>();
  const { notify } = useToast();
  const { t, content, contentLang } = useI18n();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const [sending, setSending] = useState(false);
  const [target, setTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const reset = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setNameEn('');
    setDescriptionEn('');
    setErrors(EMPTY_ERRORS);
  };

  const startEdit = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setDescription(category.description ?? '');
    setNameEn(category.english?.name ?? '');
    setDescriptionEn(category.english?.description ?? '');
    setErrors(EMPTY_ERRORS);
    setActionError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const english = { name: nameEn.trim(), description: descriptionEn.trim() || null };
    const fields: Record<string, string> = {};
    if (name.trim().length < 2) fields['name'] = t('val.name_min');
    if (english.name.length < 2) fields['english.name'] = t('val.name_min');
    if (description.trim() && !english.description) fields['english.description'] = t('editorial.required');
    if (Object.keys(fields).length) {
      setErrors({ fields, general: null });
      return;
    }
    setSending(true);
    try {
      await saveCategory({ name, description: description.trim() || null, english }, editing?.id);
      if (editing) reloadLatest();
      notify({ tone: 'success', title: editing ? t('cat.updated') : t('cat.created'), message: t('cat.saved_msg', { name: content(name.trim(), english.name) }) });
      reset();
      reload();
    } catch (err) {
      setErrors(toFormErrors(err));
    } finally {
      setSending(false);
    }
  };

  const confirmDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      const removed = target;
      await deleteCategory(removed.id);
      notify({
        tone: 'success',
        title: t('cat.deleted'),
        message: t('cat.deleted_msg', { name: content(removed.name, removed.english?.name) }),
        undo: {
          // La eliminación ya se guardó. Deshacer recrea la categoría con sus dos versiones.
          onUndo: () => {
            saveCategory({ name: removed.name, description: removed.description, english: removed.english }).then(
              () => {
                reload();
                notify({ tone: 'success', title: t('cat.restored'), message: t('cat.restored_msg', { name: content(removed.name, removed.english?.name) }) });
              },
              (err: unknown) => notify({ tone: 'error', title: t('cat.restore_error'), message: errorMessage(err) }),
            );
          },
          onCommit: () => undefined,
        },
      });
      setActionError(null);
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setTarget(null);
      setDeleting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <form onSubmit={handleSubmit} noValidate className="h-fit space-y-4 rounded-xl border border-line bg-surface p-6">
        <h2 className="font-serif text-xl font-bold text-ink">{editing ? t('cat.edit') : t('cat.new')}</h2>
        <ErrorSummary title={t('common.review_data')} errors={errors} />
        <TextField name="name" label={t('editorial.spanish_field', { field: t('cat.name') })} value={name} onChange={(e) => setName(e.target.value)} error={errors.fields['name']} maxLength={60} />
        <TextAreaField name="description" label={t('editorial.spanish_field', { field: t('cat.description') })} value={description} onChange={(e) => setDescription(e.target.value)} error={errors.fields['description']} maxLength={500} rows={3} />
        <fieldset className="space-y-3">
          <legend className="font-semibold text-ink">{t('editorial.english')}</legend>
          <p className="text-sm text-ink-soft">{t('editorial.english_hint')}</p>
          <TextField required name="english.name" label={t('editorial.english_field', { field: t('cat.name') })} value={nameEn} onChange={(e) => setNameEn(e.target.value)} error={errors.fields['english.name']} maxLength={60} />
          <TextAreaField required={Boolean(description.trim())} name="english.description" label={t('editorial.english_field', { field: t('cat.description') })} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} error={errors.fields['english.description']} maxLength={500} rows={3} />
        </fieldset>
        <div className="flex gap-3">
          <Button type="submit" loading={sending}>
            {editing ? t('cat.save') : t('cat.create')}
          </Button>
          {editing && (
            <Button type="button" variant="secondary" onClick={reset}>
              {t('common.cancel')}
            </Button>
          )}
        </div>
      </form>

      <section aria-labelledby="lista-categorias">
        <h2 id="lista-categorias" className="font-serif text-xl font-bold text-ink">
          {t('cat.list')}
        </h2>
        {actionError && (
          <div className="mt-3">
            <Alert tone="error" title={t('cat.delete_error')}>
              {actionError}
            </Alert>
          </div>
        )}
        {loading && <Skeleton className="mt-3 h-40" />}
        {error && !loading && (
          <div className="mt-3 space-y-3">
            <Alert tone="error" title={t('cat.load_error')}>
              {error}
            </Alert>
            <Button variant="secondary" onClick={reload}>
              {t('common.retry')}
            </Button>
          </div>
        )}
        {data && data.length === 0 && (
          <div className="mt-3">
            <EmptyState title={t('cat.empty')} />
          </div>
        )}
        {data && data.length > 0 && (
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
            {data.map((category) => (
              <li key={category.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p lang={contentLang(category.english)} className="font-semibold text-ink">{content(category.name, category.english?.name)}</p>
                  <p className="text-sm text-ink-soft">
                    {t(category.newsCount === 1 ? 'cat.count_one' : 'cat.count_other', { count: category.newsCount })}
                    {content(category.description, category.english?.description) && <> · <span lang={contentLang(category.english?.description)}>{content(category.description, category.english?.description)}</span></>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => startEdit(category)}>
                    {t('common.edit')}
                  </Button>
                  <Button variant="danger" onClick={() => setTarget(category)}>
                    {t('common.delete')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={target !== null}
        title={t('cat.confirm_title')}
        message={target ? t('cat.confirm_msg', { name: content(target.name, target.english?.name) }) : ''}
        confirmLabel={t('common.delete')}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
