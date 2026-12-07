import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { AccessibilityMenu } from '../components/AccessibilityMenu';
import { BreakingTicker } from '../components/BreakingTicker';
import { SESSION_EXPIRED_EVENT } from '../api/client';
import { fetchNews } from '../api/news';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useI18n } from '../i18n/useI18n';
import type { Key } from '../i18n';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

const TITLES: Record<string, Key> = {
  '/': 'title.home',
  '/login': 'title.login',
  '/registro': 'title.register',
  '/registro/anunciante': 'title.register_adv',
  '/planes': 'title.plans',
  '/cuenta': 'title.account',
  '/guardadas': 'title.saved',
  '/anunciante': 'title.advertiser',
  '/admin/noticias': 'title.admin_news',
  '/admin/noticias/nueva': 'title.new_news',
  '/admin/categorias': 'title.admin_categories',
  '/admin/pauta': 'title.admin_ads',
};

function titleOf(pathname: string): Key {
  const known = TITLES[pathname];
  if (known) return known;
  if (/^\/noticias\/\d+$/.test(pathname)) return 'title.news';
  if (/^\/admin\/noticias\/\d+\/editar$/.test(pathname)) return 'title.edit_news';
  return 'title.not_found';
}

export function Layout() {
  const { user, expireSession } = useAuth();
  const { notify } = useToast();
  const { t, lang } = useI18n();
  const latest = useFetch((signal) => fetchNews({}, signal));

  useEffect(() => {
    if (!user) return;
    // Varias peticiones pueden fallar con 401 a la vez: solo la primera avisa.
    let handled = false;
    const onExpired = () => {
      if (handled) return;
      handled = true;
      expireSession();
      notify({ tone: 'info', title: t('err.session_title'), message: t('err.session_msg') });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [user, expireSession, notify, t, lang]);

  const { pathname, hash } = useLocation();

  // React Router no desplaza hasta el ancla del hash.
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  const first = useRef(true);
  useEffect(() => {
    // El foco pasa al contenido tras cada navegación, salvo en la primera carga.
    document.title = `${t(titleOf(pathname))} | GlobalNews`;
    if (first.current) {
      first.current = false;
      return;
    }
    document.getElementById('contenido')?.focus({ preventScroll: true });
  }, [pathname]);

  // El cambio de idioma actualiza el título sin mover el foco.
  useEffect(() => {
    document.title = `${t(titleOf(pathname))} | GlobalNews`;
  }, [lang, pathname, t]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand">
        {t('layout.skip')}
      </a>
      <Navbar />
      <BreakingTicker news={latest.data} />
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-[1680px] flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div key={pathname} className="page-enter">
          <Outlet context={latest} />
        </div>
      </main>
      <Footer />
      <AccessibilityMenu />
    </div>
  );
}
