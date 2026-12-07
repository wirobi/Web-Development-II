import { useSaved } from '../context/SavedContext';
import { useI18n } from '../i18n/useI18n';
import type { News } from '../types';

interface Props {
  news: News;
  showLabel?: boolean;
  className?: string;
}

export function SaveButton({ news, showLabel = false, className = '' }: Props) {
  const { enabled, isSaved, toggle, limit } = useSaved();
  const { t } = useI18n();
  if (!enabled) return null;

  const saved = isSaved(news.id);
  const locked = limit === 0;
  const label = saved ? t('save.remove') : locked ? t('save.locked') : t('save.save');

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={() => void toggle(news)}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border text-sm font-semibold transition active:scale-95 ${
        saved ? 'border-brand bg-brand text-on-brand' : 'border-line-input bg-surface text-ink hover:bg-brand-soft'
      } ${showLabel ? 'px-4' : 'size-11'} ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
      </svg>
      {showLabel && (saved ? t('save.saved_label') : t('save.save_label'))}
    </button>
  );
}
