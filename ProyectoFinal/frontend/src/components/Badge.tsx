import { useI18n } from '../i18n/useI18n';
import type { AdStatus } from '../types';

const CATEGORY_STYLES: Record<string, string> = {
  politica: 'bg-cat-politica-bg text-cat-politica',
  economia: 'bg-cat-economia-bg text-cat-economia',
  deportes: 'bg-cat-deportes-bg text-cat-deportes',
  cultura: 'bg-cat-cultura-bg text-cat-cultura',
  tecnologia: 'bg-cat-tecnologia-bg text-cat-tecnologia',
  ambiente: 'bg-cat-ambiente-bg text-cat-ambiente',
};

const STATUS_STYLES: Record<AdStatus, string> = {
  pendiente: 'bg-warning-bg text-warning',
  aprobada: 'bg-success-bg text-success',
  rechazada: 'bg-danger-bg text-danger',
};

const BASE = 'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold';

export function CategoryBadge({ slug, name }: { slug: string; name: string }) {
  return <span className={`${BASE} ${CATEGORY_STYLES[slug] ?? 'bg-brand-soft text-brand'}`}>{name}</span>;
}

export function StatusBadge({ status }: { status: AdStatus }) {
  const { t } = useI18n();
  return <span className={`${BASE} ${STATUS_STYLES[status]}`}>{t(`status.${status}` as const)}</span>;
}

export function InfoBadge({ children }: { children: string }) {
  return <span className={`${BASE} bg-info-bg text-info`}>{children}</span>;
}
