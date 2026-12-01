import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import type { GeoPoint } from '@/types';
import { Button } from '@/components/common/Button';

const pickerIcon = L.divIcon({
  className: 'dc-picker-marker',
  html: '<div style="width:24px;height:24px;border-radius:50% 50% 50% 0;background:#06b6d4;border:2px solid white;transform:rotate(-45deg);box-shadow:0 0 8px #06b6d4aa;"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 24],
});

function ClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ point }: { point: GeoPoint }) {
  const map = useMap();
  useEffect(() => {
    map.setView([point.lat, point.lng], Math.max(map.getZoom(), 13));
  }, [point, map]);
  return null;
}

interface Props {
  value: GeoPoint | null;
  onChange: (point: GeoPoint) => void;
  height?: string;
}

export function LocationPicker({ value, onChange, height = '320px' }: Props) {
  const [locating, setLocating] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  const handleUseLocation = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'My current location' });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {value ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-accent-400" />
              {value.label} ({value.lat.toFixed(4)}, {value.lng.toFixed(4)})
            </span>
          ) : (
            'Click on the map to place a marker.'
          )}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          leftIcon={locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
          onClick={handleUseLocation}
          disabled={locating}
        >
          Use my location
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-700/60" style={{ height }}>
        <MapContainer
          center={value ? [value.lat, value.lng] : [22.5937, 79.9629]}
          zoom={value ? 13 : 5}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
          ref={(instance) => {
            if (instance) mapRef.current = instance;
          }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; OpenStreetMap &copy; CARTO'
          />
          <ClickHandler
            onClick={(lat, lng) => {
              onChange({ lat, lng, label: `Pinned location (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
            }}
          />
          {value && (
            <>
              <Marker position={[value.lat, value.lng]} icon={pickerIcon} />
              <Recenter point={value} />
            </>
          )}
        </MapContainer>
      </div>
      <p className="text-xs text-slate-500">
        Demo data — coordinates are approximate. Browser geolocation requires permission.
      </p>
    </div>
  );
}
