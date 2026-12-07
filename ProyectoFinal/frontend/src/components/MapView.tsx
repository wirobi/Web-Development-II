import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer, ZoomControl } from 'react-leaflet';
import { useI18n } from '../i18n/useI18n';
import { pinIcon } from '../utils/mapIcon';

export default function MapView({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  const { t, lang } = useI18n();
  return (
    <div role="region" aria-label={t('news.map_of', { label })}>
      <MapContainer center={[latitude, longitude]} zoom={11} zoomControl={false} scrollWheelZoom={false} className="h-72 w-full rounded-xl border border-line">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ZoomControl key={`zoom-${lang}`} zoomInTitle={t('editorial.map_zoom_in')} zoomOutTitle={t('editorial.map_zoom_out')} />
        <Marker key={`marker-${lang}`} position={[latitude, longitude]} icon={pinIcon} alt={t('editorial.map_marker')} />
      </MapContainer>
    </div>
  );
}
