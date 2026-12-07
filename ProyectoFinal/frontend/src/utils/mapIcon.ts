import L from 'leaflet';

// Ícono propio en SVG: los marcadores por defecto de Leaflet no cargan con el empaquetado de Vite.
export const pinIcon = L.divIcon({
  className: '',
  html: '<svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg"><path d="M16 0C7.2 0 0 7 0 15.6 0 27 16 42 16 42s16-15 16-26.4C32 7 24.8 0 16 0Z" fill="#1d4ed8"/><circle cx="16" cy="15" r="6" fill="#fff"/></svg>',
  iconSize: [32, 42],
  iconAnchor: [16, 42],
});
