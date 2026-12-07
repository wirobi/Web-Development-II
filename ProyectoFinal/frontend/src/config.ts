export const WEATHER_PLACE = {
  name: import.meta.env['VITE_WEATHER_CITY'] ?? 'San Carlos, Costa Rica',
  latitude: Number(import.meta.env['VITE_WEATHER_LAT'] ?? 10.3231),
  longitude: Number(import.meta.env['VITE_WEATHER_LON'] ?? -84.4307),
};

export const ROLE_HOME = {
  admin: '/admin/noticias',
  publicitario: '/anunciante',
  cliente: '/',
} as const;

type Role = keyof typeof ROLE_HOME;

// Secciones exclusivas de cada rol: evita volver tras el login a una ruta que respondería 403.
const ROLE_SECTIONS: [prefix: string, role: Role][] = [
  ['/admin', 'admin'],
  ['/anunciante', 'publicitario'],
  ['/guardadas', 'cliente'],
];

export const canVisit = (role: Role, path: string) =>
  ROLE_SECTIONS.every(([prefix, owner]) => !path.startsWith(prefix) || owner === role);
