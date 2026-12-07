import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { Logo } from '../components/Logo';
import { buttonClasses } from '../components/Button';
import { ROLE_HOME } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../hooks/useTheme';
import { useI18n } from '../i18n/useI18n';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { UserMenu } from '../components/UserMenu';
import { errorMessage } from '../api/client';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm ${isActive ? 'font-bold text-brand' : 'font-medium text-ink-soft hover:text-ink'}`;

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { notify } = useToast();
  const { t } = useI18n();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const onPlans = pathname === '/registro' && hash === '#planes';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const scrolledRef = useRef(false);
  scrolledRef.current = scrolled;
  const keepUntil = useRef(0);
  useEffect(() => {
    if (!scrolledRef.current) return;
    keepUntil.current = Date.now() + 700;
    const reset = window.setTimeout(() => {
      if (window.scrollY <= 4) setScrolled(false);
    }, 700);
    return () => window.clearTimeout(reset);
  }, [pathname, hash]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > 24) setScrolled(true);
        else if (y <= 4 && Date.now() > keepUntil.current) setScrolled(false);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const close = () => setOpen(false);
  const handleLogout = async () => {
    close();
    try {
      await logout();
    } catch (error) {
      notify({ tone: 'error', title: t('err.unexpected'), message: errorMessage(error) });
      return;
    }
    notify({ tone: 'info', icon: 'logout', title: t('nav.logout_title'), message: t('nav.logout_msg') });
    navigate('/');
  };

  return (
    // Solo el color del fondo cambia de opacidad para evitar rasterizar el carrusel animado.
    <header className={`sticky top-0 z-30 border-b bg-surface transition-[background-color,box-shadow] duration-300 ${scrolled && !open ? 'border-transparent shadow-lg md:bg-surface/85' : 'border-line'}`}>
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <Logo />

        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line-input px-3 text-sm font-semibold text-ink md:hidden"
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? t('nav.close') : t('nav.menu')}
        </button>

        <nav
          id="menu-principal"
          aria-label={t('nav.main')}
          className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-b border-line bg-surface p-4 md:static md:flex md:flex-row md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0`}
        >
          <NavLink to="/" end className={linkClass} onClick={close}>
            {t('nav.home')}
          </NavLink>
          {!user && (
            <Link
              to="/registro#planes"
              aria-current={onPlans ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-sm ${onPlans ? 'font-bold text-brand' : 'font-medium text-ink-soft hover:text-ink'}`}
              onClick={close}
            >
              {t('nav.plans')}
            </Link>
          )}
          {user?.role === 'cliente' && (
            <NavLink to="/guardadas" className={linkClass} onClick={close}>
              {t('nav.saved')}
            </NavLink>
          )}
          {user && user.role !== 'cliente' && (
            <NavLink
              to={ROLE_HOME[user.role]}
              className={() => linkClass({ isActive: pathname.startsWith(`/${ROLE_HOME[user.role].split('/')[1]}`) })}
              onClick={close}
            >
              {t('nav.panel')}
            </NavLink>
          )}

          {!loading && !user && <LanguageSwitcher />}

          <button
            type="button"
            onClick={toggle}
            className="theme-toggle grid size-11 place-items-center rounded-full text-ink-soft transition hover:bg-brand-soft hover:text-ink active:scale-90"
            aria-label={theme === 'dark' ? t('theme.to_light') : t('theme.to_dark')}
            title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <g className="theme-toggle__sun">
                <circle cx="12" cy="12" r="4.5" fill="currentColor" />
                <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8" />
              </g>
              <path className="theme-toggle__moon" d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" fill="currentColor" />
            </svg>
          </button>

          {user ? (
            <UserMenu user={user} onLogout={handleLogout} onNavigate={close} />
          ) : (
            <div className="flex flex-col gap-2 md:ml-2 md:flex-row">
              <Link to="/login" className={buttonClasses('secondary')} onClick={close}>
                {t('nav.login')}
              </Link>
              <Link to="/registro" className={buttonClasses('primary')} onClick={close}>
                {t('nav.register')}
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
