import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/useI18n';

const INK = '#0b1b4d';
const PAPER = '#f6f1e3';

export function GlobiMark({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 300 300" width={size} height={size} aria-hidden="true" focusable="false" className="globi">
      <g className="globi__body">
        <ellipse className="globi__foot globi__foot--l" cx="106" cy="279" rx="28" ry="17" fill="#fff" stroke={INK} strokeWidth="6" />
        <ellipse className="globi__foot globi__foot--r" cx="194" cy="279" rx="28" ry="17" fill="#fff" stroke={INK} strokeWidth="6" />
        <g className="globi__head">
          <circle cx="150" cy="99" r="85" fill="#2563eb" stroke={INK} strokeWidth="7" />
          <ellipse cx="94" cy="68" rx="23" ry="17" fill="#4ade80" />
          <ellipse cx="196" cy="42" rx="20" ry="14" fill="#4ade80" />
          <ellipse cx="206" cy="130" rx="19" ry="20" fill="#4ade80" />
          <g className="globi__eyes">
            <ellipse cx="127" cy="94" rx="19" ry="22" fill="#fff" stroke={INK} strokeWidth="5" />
            <ellipse cx="173" cy="94" rx="19" ry="22" fill="#fff" stroke={INK} strokeWidth="5" />
            <ellipse className="globi__pupil" cx="132" cy="94" rx="8" ry="10" fill={INK} />
            <ellipse className="globi__pupil" cx="178" cy="94" rx="8" ry="10" fill={INK} />
          </g>
          <path className="globi__smile" d="M122 132 Q150 156 178 132" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path className="globi__smile-wide" d="M122 132 Q150 168 178 132" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        </g>
        <g className="globi__paper">
          <rect x="14" y="146" width="136" height="140" rx="8" fill={PAPER} stroke={INK} strokeWidth="6" />
          <rect x="150" y="140" width="136" height="146" rx="8" fill={PAPER} stroke={INK} strokeWidth="6" />
          <rect x="30" y="164" width="104" height="14" rx="3" fill={INK} />
          <rect x="30" y="190" width="104" height="42" rx="4" fill="#2563eb" opacity="0.4" />
          <rect x="30" y="246" width="104" height="8" rx="2" fill={INK} opacity="0.5" />
          <rect x="166" y="160" width="104" height="14" rx="3" fill={INK} />
          <rect x="166" y="190" width="104" height="8" rx="2" fill={INK} opacity="0.5" />
          <rect x="166" y="210" width="104" height="8" rx="2" fill={INK} opacity="0.5" />
          <rect x="166" y="230" width="70" height="8" rx="2" fill={INK} opacity="0.5" />
          <circle cx="17" cy="170" r="19" fill="#fff" stroke={INK} strokeWidth="6" />
          <circle cx="283" cy="170" r="19" fill="#fff" stroke={INK} strokeWidth="6" />
        </g>
      </g>
    </svg>
  );
}

export function GlobiSeat() {
  const ref = useRef<HTMLButtonElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let rest = 0;
    // Se agrupan los movimientos en un cuadro para evitar actualizaciones de estilo por cada evento.
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 3);
        const len = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, len / 300);
        el.style.setProperty('--px', String((dx / len) * k));
        el.style.setProperty('--py', String((dy / len) * k));
      });
    };
    // En pantallas táctiles las pupilas vuelven al centro poco después de soltar el dedo.
    const relax = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      rest = window.setTimeout(() => {
        el.style.setProperty('--px', '0');
        el.style.setProperty('--py', '0');
      }, 1200);
    };
    window.addEventListener('pointermove', look, { passive: true });
    window.addEventListener('pointerdown', look, { passive: true });
    window.addEventListener('pointerup', relax, { passive: true });
    window.addEventListener('pointercancel', relax, { passive: true });
    return () => {
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
      window.removeEventListener('pointerup', relax);
      window.removeEventListener('pointercancel', relax);
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
    };
  }, []);

  const goToNews = () => document.getElementById('noticias')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <button
      ref={ref}
      type="button"
      onClick={goToNews}
      aria-label={t('globi.aria')}
      className="globi-host globi-seat group absolute -bottom-1 right-1 z-10 cursor-pointer rounded-2xl sm:-bottom-3.5 sm:right-4 [&>svg]:size-14 sm:[&>svg]:size-24 lg:[&>svg]:size-[130px]"
    >
      <span aria-hidden="true" className="globi-bubble absolute -left-32 top-3 whitespace-nowrap rounded-xl bg-white px-3 py-1.5 text-sm font-bold text-slate-900 shadow-lg">
        {t('globi.bubble')}
      </span>
      <GlobiMark size={130} />
    </button>
  );
}
