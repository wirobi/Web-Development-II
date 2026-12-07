import { en } from './en';
import { es, type Key } from './es';

export type Lang = 'es' | 'en';
export type { Key };

const STORAGE_KEY = 'globalnews-lang';
const DICTIONARIES: Record<Lang, Record<Key, string>> = { es, en };
const LOCALES: Record<Lang, string> = { es: 'es-CR', en: 'en-US' };

// Prioriza la elección guardada; si no hay, usa el idioma del navegador (inglés o español por defecto).
function detect(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'es' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es';
}

let current: Lang = detect();
document.documentElement.lang = current;
const listeners = new Set<() => void>();

export const getLang = (): Lang => current;
export const getLocale = (): string => LOCALES[current];

export function setLang(lang: Lang): void {
  if (lang === current) return;
  current = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const interpolate = (text: string, params?: Record<string, string | number>) =>
  params ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`)) : text;

// Se puede usar fuera de React (por ejemplo en api/); los componentes usan useI18n para volver a pintarse al cambiar de idioma.
export function t(key: Key, params?: Record<string, string | number>): string {
  return interpolate(DICTIONARIES[current][key], params);
}

// Para claves que dependen de datos (nombre de un plan o paquete): si no hay traducción se devuelve el valor original.
export function tOr(key: string, fallback: string): string {
  const text = (DICTIONARIES[current] as Record<string, string>)[key];
  return text ?? fallback;
}
