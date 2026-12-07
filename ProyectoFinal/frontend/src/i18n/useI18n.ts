import { useSyncExternalStore } from 'react';
import { getLang, setLang, subscribe, t, tOr, type Lang } from './index';

export function useI18n() {
  const lang: Lang = useSyncExternalStore(subscribe, getLang);
  const content = <T>(original: T, english: T | null | undefined): T =>
    lang === 'en' ? english ?? original : original;
  // El lector de pantalla debe pronunciar el texto de respaldo en su idioma original.
  const contentLang = (english: unknown): Lang => (lang === 'en' && english != null ? 'en' : 'es');
  return { lang, setLang, t, tOr, content, contentLang };
}
