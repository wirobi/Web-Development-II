import { useEffect, useId, useRef } from 'react';
import { useI18n } from '../i18n/useI18n';
import { Button } from './Button';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  loading?: boolean;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel, loading = false, tone = 'danger', onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useI18n();
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onCancel();
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-black/50"
    >
      <h2 id={`${id}-title`} className="font-serif text-xl font-bold">{title}</h2>
      <p id={`${id}-message`} className="mt-2 text-sm text-ink-soft">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" autoFocus disabled={loading} onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button variant={tone === 'danger' ? 'danger-solid' : 'primary'} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
