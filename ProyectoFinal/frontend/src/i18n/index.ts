import { en } from './en';
import type { Language } from '../types';
import { es, type Key } from './es';

export type { Key };

const STORAGE_KEY = 'globalnews-lang';
const DICTIONARIES: Record<Language, Record<Key, string>> = { es, en };
const LOCALES: Record<Language, string> = { es: 'es-CR', en: 'en-US' };

function detect(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'es' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es';
}

let current: Language = detect();
document.documentElement.lang = current;
const listeners = new Set<() => void>();

export const getLang = (): Language => current;
export const getLocale = (): string => LOCALES[current];

export function setLang(lang: Language): void {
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

// Para usar fuera de React; los componentes usan useI18n para repintarse.
export function t(key: Key, params?: Record<string, string | number>): string {
  return interpolate(DICTIONARIES[current][key], params);
}

export function tOr(key: string, fallback: string): string {
  const text = (DICTIONARIES[current] as Record<string, string>)[key];
  return text ?? fallback;
}
