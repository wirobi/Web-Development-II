import type { Role } from './types';

export const WEATHER_PLACE = {
  name: import.meta.env['VITE_WEATHER_CITY'] ?? 'San Carlos, Costa Rica',
  latitude: Number(import.meta.env['VITE_WEATHER_LAT'] ?? 10.3231),
  longitude: Number(import.meta.env['VITE_WEATHER_LON'] ?? -84.4307),
};

export const ROLE_HOME: Record<Role, string> = {
  admin: '/admin/noticias',
  publicitario: '/anunciante',
  cliente: '/',
};

// Evita volver tras el login a una ruta de otro rol (403).
const ROLE_SECTIONS: [prefix: string, role: Role][] = [
  ['/admin', 'admin'],
  ['/anunciante', 'publicitario'],
  ['/guardadas', 'cliente'],
];

export const canVisit = (role: Role, path: string) =>
  ROLE_SECTIONS.every(([prefix, owner]) => !path.startsWith(prefix) || owner === role);
