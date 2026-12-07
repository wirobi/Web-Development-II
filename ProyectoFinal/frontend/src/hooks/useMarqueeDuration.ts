import { useLayoutEffect, useRef } from 'react';

export const MARQUEE_SPEED = { headlines: 60, covers: 30 } as const;

// Se mide una sola copia para mantener la velocidad con cualquier ancho.
// Fuera de pantalla se pausa para no recomponer capas.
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
