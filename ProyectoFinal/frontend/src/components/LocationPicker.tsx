import 'leaflet/dist/leaflet.css';
import { useEffect, useId, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import { useI18n } from '../i18n/useI18n';
import { pinIcon } from '../utils/mapIcon';
import { Button } from './Button';

export interface Point {
  latitude: number;
  longitude: number;
}

const toPoint = ({ lat, lng }: { lat: number; lng: number }): Point => ({
  latitude: Number(lat.toFixed(6)),
  longitude: Number(lng.toFixed(6)),
});

function MapInteraction({ onPick, hintId, label }: { onPick: (point: Point) => void; hintId: string; label: string }) {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    container.setAttribute('role', 'group');
    container.setAttribute('aria-label', label);
    container.setAttribute('aria-describedby', hintId);
  }, [map, hintId, label]);
  useMapEvents({
    click: (event) => onPick(toPoint(event.latlng.wrap())),
  });
  return null;
}

export default function LocationPicker({ value, onChange }: { value: Point | null; onChange: (point: Point) => void }) {
  const { t, lang } = useI18n();
  const hintId = useId();
  const [map, setMap] = useState<LeafletMap | null>(null);
  const center: [number, number] = value ? [value.latitude, value.longitude] : [10.0, -84.2];
  return (
    <div className="space-y-2">
      <p id={hintId} className="text-sm text-ink-soft">{t('form.map_keyboard_hint')}</p>
      <div className="relative isolate">
        <MapContainer ref={setMap} center={center} zoom={value ? 10 : 7} zoomControl={false} className="relative z-0 h-72 w-full rounded-xl border border-line-input">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ZoomControl key={`zoom-${lang}`} zoomInTitle={t('editorial.map_zoom_in')} zoomOutTitle={t('editorial.map_zoom_out')} />
          <MapInteraction onPick={onChange} hintId={hintId} label={t('form.picker_aria')} />
          {value && <Marker key={`marker-${lang}`} position={[value.latitude, value.longitude]} icon={pinIcon} alt={t('editorial.map_marker')} />}
        </MapContainer>
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 px-1 font-bold leading-tight text-slate-900">+</span>
      </div>
      <Button type="button" variant="secondary" disabled={!map} onClick={() => map && onChange(toPoint(map.getCenter().wrap()))}>
        {t('form.map_use_center')}
      </Button>
    </div>
  );
}
