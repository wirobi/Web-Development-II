import { useSyncExternalStore } from 'react';
import { getLang, setLang, subscribe, t, tOr, type Lang } from './index';

export function useI18n() {
  const lang: Lang = useSyncExternalStore(subscribe, getLang);
  return { lang, setLang, t, tOr };
}
