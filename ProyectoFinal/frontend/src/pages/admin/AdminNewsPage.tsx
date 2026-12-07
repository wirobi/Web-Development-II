import { useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { deleteNews } from '../../api/catalog';
import { errorMessage } from '../../api/client';
import { Alert } from '../../components/Alert';
import { CategoryBadge } from '../../components/Badge';
import { Button, buttonClasses } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { Skeleton } from '../../components/Skeleton';
import { useToast } from '../../context/ToastContext';
import type { FetchState } from '../../hooks/useFetch';
import { useI18n } from '../../i18n/useI18n';
import type { News } from '../../types';
import { formatDate } from '../../utils/format';

export default function AdminNewsPage() {
  const { data, loading, error, reload } = useOutletContext<FetchState<News[]>>();
  const { notify } = useToast();
  const { t, content, contentLang } = useI18n();
  const [target, setTarget] = useState<News | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);

  // La noticia se oculta de inmediato y se borra al cerrar o vencer el aviso, de modo que pueda recuperarse al deshacer.
  const confirmDelete = () => {
    if (!target) return;
    const item = target;
    const restore = () => setHidden((current) => current.filter((id) => id !== item.id));
    setTarget(null);
    setActionError(null);
    setHidden((current) => [...current, item.id]);
    notify({
      tone: 'success',
      title: t('adm_news.deleted'),
      message: t('adm_news.deleted_msg', { title: content(item.title, item.english?.title) }),
      undo: {
        onUndo: restore,
        onCommit: async () => {
          try {
            await deleteNews(item.id);
            reload();
          } catch (err) {
            restore();
            notify({ tone: 'error', title: t('adm_news.delete_error'), message: errorMessage(err) });
          }
        },
      },
    });
  };

  const visible = data?.filter((item) => !hidden.includes(item.id));

  return (
    <section aria-labelledby="titulo-noticias">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-noticias" className="font-serif text-2xl font-bold text-ink">
          {t('adm_news.title')}
        </h2>
        <Link to="/admin/noticias/nueva" className={buttonClasses('primary')}>
          {t('adm_news.new')}
        </Link>
      </div>

      {actionError && (
        <div className="mt-4">
          <Alert tone="error" title={t('adm_news.action_error')}>
            {actionError}
          </Alert>
        </div>
      )}
      {loading && <Skeleton className="mt-4 h-48" />}
      {error && !loading && (
        <div className="mt-4 space-y-3">
          <Alert tone="error" title={t('adm_news.load_error')}>
            {error}
          </Alert>
          <Button variant="secondary" onClick={reload}>
            {t('common.retry')}
          </Button>
        </div>
      )}
      {visible && visible.length === 0 && (
        <div className="mt-4">
          <EmptyState title={t('adm_news.empty_title')}>{t('adm_news.empty_text')}</EmptyState>
        </div>
      )}
      {visible && visible.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line bg-brand-soft text-ink">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">{t('adm_news.col_title')}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{t('adm_news.col_category')}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{t('adm_news.col_date')}</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">{t('adm_news.col_actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium text-ink">
                    <Link to={`/noticias/${item.id}`} className="hover:text-brand hover:underline">
                      <span lang={contentLang(item.english)}>{content(item.title, item.english?.title)}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span lang={contentLang(item.categoryNameEn)}><CategoryBadge slug={item.categorySlug} name={content(item.categoryName, item.categoryNameEn)} /></span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{formatDate(item.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/noticias/${item.id}/editar`} className={buttonClasses('secondary')}>
                        {t('common.edit')}
                      </Link>
                      <Button variant="danger" onClick={() => setTarget(item)}>
                        {t('common.delete')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={target !== null}
        title={t('adm_news.confirm_title')}
        message={target ? t('adm_news.confirm_msg', { title: content(target.title, target.english?.title) }) : ''}
        confirmLabel={t('common.delete')}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </section>
  );
}
