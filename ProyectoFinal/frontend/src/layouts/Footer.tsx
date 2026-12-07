import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { fetchCategories } from '../api/catalog';
import { GlobiMark } from '../components/Globi';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME } from '../config';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';

const linkClass =
  'inline-flex min-h-8 items-center rounded text-sm text-hero-on/80 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <h2 className="border-b border-white/15 pb-2 text-xs font-extrabold uppercase tracking-widest text-white">{title}</h2>
      <ul className="mt-3 space-y-0.5">{children}</ul>
    </nav>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <li>
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
        {children}
        <span className="sr-only">{t('footer.new_tab')}</span>
      </a>
    </li>
  );
}

export function Footer() {
  const { user } = useAuth();
  const { t, content, contentLang } = useI18n();
  const { data: categories } = useFetch(fetchCategories);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t-4 border-hero-breaking bg-hero-from text-hero-on">
      <div className="mx-auto grid max-w-[1680px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12 lg:px-10">
        <div>
          <Link to="/" className="globi-host inline-flex items-center gap-3 rounded" aria-label={t('common.home_aria')}>
            <GlobiMark size={72} />
            <span className="font-serif text-4xl font-bold tracking-tight text-white">GlobalNews</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-hero-on/80">
            {t('footer.tagline')}
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
            <span aria-hidden="true" className="live-dot size-1.5 rounded-full bg-hero-breaking" />
            {t('footer.live')}
          </p>
        </div>

        <Column title={t('footer.nav')}>
          <li>
            <Link to="/" className={linkClass}>
              {t('nav.home')}
            </Link>
          </li>
          {!user && (
            <li>
              <Link to="/registro#planes" className={linkClass}>
                {t('nav.plans')}
              </Link>
            </li>
          )}
          {user ? (
            user.role !== 'cliente' && (
              <li>
                <Link to={ROLE_HOME[user.role]} className={linkClass}>
                  {t('nav.panel')}
                </Link>
              </li>
            )
          ) : (
            <>
              <li>
                <Link to="/login" className={linkClass}>
                  {t('nav.login')}
                </Link>
              </li>
              <li>
                <Link to="/registro" className={linkClass}>
                  {t('footer.create_account')}
                </Link>
              </li>
            </>
          )}
        </Column>

        <Column title={t('footer.categories')}>
          {categories?.map((category) => (
            <li key={category.id}>
              <Link to={`/?category=${category.slug}`} className={linkClass}>
                <span lang={contentLang(category.english)}>{content(category.name, category.english?.name)}</span>
              </Link>
            </li>
          ))}
        </Column>

        <Column title={t('footer.sources')}>
          <External href="https://open-meteo.com/">{t('footer.weather')}</External>
          <External href="https://www.exchangerate-api.com">{t('footer.exchange')}</External>
          <External href="https://www.openstreetmap.org/copyright">{t('footer.maps')}</External>
        </Column>
      </div>

      <div className="border-t border-white/15 bg-black/20">
        <div className="mx-auto flex max-w-[1680px] flex-col gap-3 px-4 py-5 text-sm text-hero-on/75 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
          <p>
            {t('footer.rights', { year })}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-white/25 px-4 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:self-auto"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m18 15-6-6-6 6" />
            </svg>
            {t('footer.top')}
          </button>
        </div>
      </div>
    </footer>
  );
}
