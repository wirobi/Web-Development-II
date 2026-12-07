import { useLayoutEffect, useRef } from 'react';

export const MARQUEE_SPEED = { headlines: 60, covers: 30 } as const;

// Se mide una sola copia de la pista para mantener la velocidad aunque cambie el ancho de los titulares.
// La animación se pausa fuera de pantalla para no recomponer capas que el usuario no ve.
export function useMarqueeDuration<T extends HTMLElement>(speed: number, deps: unknown[]) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const half = el.scrollWidth / 2;
      if (half > 0) el.style.animationDuration = `${Math.round(half / speed)}s`;
    };
    apply();
    const resize = new ResizeObserver(apply);
    resize.observe(el);
    const visibility = new IntersectionObserver(([entry]) => {
      el.style.animationPlayState = entry?.isIntersecting ? 'running' : 'paused';
    });
    visibility.observe(el.parentElement ?? el);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, deps);
  return ref;
}
