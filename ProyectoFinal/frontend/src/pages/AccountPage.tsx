import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { errorMessage } from '../api/client';
import { buttonClasses } from '../components/Button';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/useI18n';
import type { Language } from '../types';
import { initialsOf } from '../utils/format';

function Section({ title, description, children, delay }: { title: string; description: string; children: ReactNode; delay: number }) {
  return (
    <section
      className="rise-in grid gap-4 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[14rem_1fr] md:gap-8"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div>
        <h2 className="font-serif text-lg font-bold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3 last:border-b-0">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

export default function AccountPage() {
  const { t } = useI18n();
  const { user, changeLanguage } = useAuth();
  const { notify } = useToast();
  if (!user) return null;

  const selectLanguage = (language: Language) => {
    if (language === user.language) return;
    changeLanguage(language)
      .then(() => notify({ tone: 'success', title: t('account.lang_saved') }))
      .catch((error: unknown) => notify({ tone: 'error', title: t('lang.error'), message: errorMessage(error) }));
  };

  const savedLimit =
    user.maxSaved === null ? t('account.saved_unlimited') : user.maxSaved === 0 ? t('account.saved_none') : t('account.saved_up_to', { count: user.maxSaved });

  return (
    <div className="page-enter mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-bold text-ink">{t('account.title')}</h1>
        <p className="mt-1 text-ink-soft">{t('account.lead')}</p>
      </header>

      <Section title={t('account.profile')} description={t('account.profile_desc')} delay={0}>
        <div className="mb-2 flex items-center gap-4">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-lg font-bold text-on-brand">
            {initialsOf(user.name)}
          </span>
          <div className="min-w-0">
            <p className="break-words font-semibold text-ink">{user.name}</p>
            <p className="break-all text-sm text-ink-soft">{user.email}</p>
          </div>
        </div>
        <dl>
          <Row label={t('user.role')}>{t(`role.${user.role}` as const)}</Row>
        </dl>
      </Section>

      <Section title={t('user.language')} description={t('account.lang_desc')} delay={60}>
        <LanguageSwitcher className="" onSelect={selectLanguage} />
      </Section>

      {user.role === 'cliente' && (
        <Section title={t('account.subscription')} description={t('account.subscription_desc')} delay={120}>
          <dl>
            <Row label={t('user.plan')}>{user.planName ?? t('user.no_plan')}</Row>
            <Row label={t('account.saved')}>{savedLimit}</Row>
            <Row label={t('account.sponsored')}>{user.adFree ? t('account.sponsored_off') : t('account.sponsored_on')}</Row>
          </dl>
          <Link to="/planes" className={`${buttonClasses('secondary')} mt-4`}>
            {t('account.manage_plan')}
          </Link>
        </Section>
      )}

      {user.role === 'publicitario' && (
        <Section title={t('account.subscription')} description={t('account.adv_desc')} delay={120}>
          <p className="text-sm text-ink">{t('account.adv_no_plan')}</p>
          <Link to={ROLE_HOME.publicitario} className={`${buttonClasses('secondary')} mt-4`}>
            {t('nav.panel')}
          </Link>
        </Section>
      )}
    </div>
  );
}
