import { useCallback, useEffect, useState } from 'react';

export type TextSize = 'normal' | 'large' | 'xlarge';
interface A11yPrefs {
  reduceEffects: boolean;
  textSize: TextSize;
  underlineLinks: boolean;
}

const KEY = 'globalnews-a11y';
const DEFAULTS: A11yPrefs = { reduceEffects: false, textSize: 'normal', underlineLinks: false };

// Un JSON dañado en localStorage no debe romper la app: se vuelve a los valores por defecto.
const read = (): A11yPrefs => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<A11yPrefs>;
    return { ...DEFAULTS, ...saved };
  } catch {
    return DEFAULTS;
  }
};

// Las preferencias se reflejan como atributos data-* en <html> para que el CSS reaccione a ellas.
export const applyA11y = (p: A11yPrefs) => {
  const root = document.documentElement;
  root.dataset['reduce'] = String(p.reduceEffects);
  root.dataset['text'] = p.textSize;
  root.dataset['underline'] = String(p.underlineLinks);
};

export function useAccessibility() {
  const [prefs, setPrefs] = useState<A11yPrefs>(read);

  useEffect(() => {
    applyA11y(prefs);
    localStorage.setItem(KEY, JSON.stringify(prefs));
  }, [prefs]);

  const update = useCallback((patch: Partial<A11yPrefs>) => setPrefs((p) => ({ ...p, ...patch })), []);
  const reset = useCallback(() => setPrefs(DEFAULTS), []);
  return { prefs, update, reset };
}
