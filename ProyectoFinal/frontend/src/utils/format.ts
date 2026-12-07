import { getLocale } from '../i18n';

// Los formateadores dependen del idioma activo, por eso se crean al usarlos (Intl guarda en caché internamente).
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat(getLocale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
export const formatMoney = (value: number, currency = 'USD') =>
  new Intl.NumberFormat(getLocale(), { style: 'currency', currency }).format(value);

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('');

export const excerpt = (text: string, max = 140) =>
  text.length <= max ? text : `${text.slice(0, max).trimEnd()}…`;
