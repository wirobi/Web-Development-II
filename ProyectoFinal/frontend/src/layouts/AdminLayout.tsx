import { NavLink, Outlet, useOutletContext } from 'react-router';
import type { FetchState } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import type { News } from '../types';

const tab = ({ isActive }: { isActive: boolean }) =>
  `min-h-11 inline-flex items-center border-b-2 px-4 text-sm ${
    isActive ? 'border-brand font-bold text-brand' : 'border-transparent font-medium text-ink-soft hover:text-ink'
  }`;

export function AdminLayout() {
  const { t } = useI18n();
  const latest = useOutletContext<FetchState<News[]>>();
  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-ink">{t('admin.title')}</h1>
      <nav aria-label={t('admin.nav')} className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
        <NavLink to="/admin/noticias" className={tab}>
          {t('admin.tab_news')}
        </NavLink>
        <NavLink to="/admin/categorias" className={tab}>
          {t('admin.tab_categories')}
        </NavLink>
        <NavLink to="/admin/pauta" className={tab}>
          {t('admin.tab_ads')}
        </NavLink>
      </nav>
      <div className="mt-6">
        <Outlet context={latest} />
      </div>
    </div>
  );
}
