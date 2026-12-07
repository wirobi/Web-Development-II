import { Link } from 'react-router';
import { buttonClasses } from '../components/Button';
import { useI18n } from '../i18n/useI18n';

export default function ForbiddenPage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="font-serif text-6xl font-bold text-brand">403</p>
      <h1 className="mt-2 font-serif text-2xl font-bold text-ink">{t('forbidden.title')}</h1>
      <p className="mt-2 text-ink-soft">{t('forbidden.text')}</p>
      <Link to="/" className={`${buttonClasses('primary')} mt-6`}>
        {t('common.back_home')}
      </Link>
    </div>
  );
}
