import { useSyncExternalStore } from 'react';
import type { Language } from '../types';
import { getLang, setLang, subscribe, t, tOr } from './index';

export function useI18n() {
  const lang: Language = useSyncExternalStore(subscribe, getLang);
  return { lang, setLang, t, tOr };
}
