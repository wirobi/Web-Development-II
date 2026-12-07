import { Link } from 'react-router';
import { useI18n } from '../i18n/useI18n';
import { GlobiMark } from './Globi';

export function Logo() {
  const { t } = useI18n();
  return (
    <Link to="/" className="globi-host flex items-center gap-2" aria-label={t('common.home_aria')}>
      <GlobiMark size={46} />
      <span className="font-serif text-2xl font-bold tracking-tight text-ink">GlobalNews</span>
    </Link>
  );
}
