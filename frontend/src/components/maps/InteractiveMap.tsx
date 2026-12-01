import { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { MapMarker } from '@/types';
import { severityConfig, categoryConfig, statusConfig } from '@/utils/constants';
import { Link } from 'react-router-dom';

function createSeverityIcon(severity: MapMarker['severity']): L.DivIcon {
  const cfg = severityConfig[severity];
  const sizes: Record<string, number> = { critical: 16, high: 14, medium: 12, low: 10 };
  const size = sizes[severity];
  const pulse = severity === 'critical' ? `<span class="dc-marker-pulse critical"></span>` : '';
  const colorMap: Record<string, string> = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#f59e0b',
    low: '#3b82f6',
  };
  return L.divIcon({
    className: 'dc-marker',
    html: `
      <div style="position:relative;width:${size * 2}px;height:${size * 2}px;">
        ${pulse}
        <div style="width:${size * 2}px;height:${size * 2}px;border-radius:50%;background:${colorMap[severity]};border:2px solid rgba(255,255,255,0.8);box-shadow:0 0 6px ${colorMap[severity]}aa;"></div>
      </div>
    `,
    iconSize: [size * 2, size * 2],
    iconAnchor: [size, size],
    popupAnchor: [0, -size],
  });
}

function FitBounds({ incidents }: { incidents: MapMarker[] }) {
  const map = useMap();
  useEffect(() => {
    if (incidents.length === 0) return;
    const bounds = L.latLngBounds(incidents.map((i) => [i.location.lat, i.location.lng]));
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [incidents, map]);
  return null;
}

interface Props {
  incidents: MapMarker[];
  height?: string;
  focusIncidentId?: string;
}

export function InteractiveMap({ incidents, height = '500px', focusIncidentId }: Props) {
  const markers = useMemo(
    () =>
      incidents.map((inc) => ({
        incident: inc,
        icon: createSeverityIcon(inc.severity),
      })),
    [incidents]
  );

  const focused = focusIncidentId
    ? incidents.find((i) => i.id === focusIncidentId)
    : undefined;

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-700/60" style={{ height }}>
      <MapContainer
        center={focused ? [focused.location.lat, focused.location.lng] : [22.5937, 79.9629]}
        zoom={focused ? 13 : 5}
        scrollWheelZoom
        style={{ height: '100%', width: '100%' }}
        attributionControl
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        {markers.map(({ incident, icon }) => (
          <Marker
            key={incident.id}
            position={[incident.location.lat, incident.location.lng]}
            icon={icon}
          >
            <Popup>
              <div className="min-w-[200px] space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">{incident.code}</span>
                </div>
                <h3 className="font-semibold text-slate-100">{incident.title}</h3>
                <p className="text-xs text-slate-400">{categoryConfig[incident.category].label} • {incident.location.label}</p>
                <div className="flex items-center gap-2">
                  <span className="rounded-full px-2 py-0.5 text-xs font-medium" style={{
                    background: 'rgba(239,68,68,0.15)',
                    color: severityConfig[incident.severity].text.replace('text-', '') === 'critical' ? '#ef4444' : '#f97316'
                  }}>
                    {severityConfig[incident.severity].label}
                  </span>
                  <span className="text-xs text-slate-400">{statusConfig[incident.status].label}</span>
                </div>
                <Link to={`/map?incident=${incident.id}`} className="text-xs font-medium text-accent-400 hover:underline">
                  View details →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
        <FitBounds incidents={incidents} />
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[500] rounded-lg border border-slate-700 bg-slate-850/95 p-3 shadow-lg backdrop-blur-sm">
        <p className="mb-2 text-xs font-semibold text-slate-300">Severity</p>
        <div className="space-y-1.5">
          {(['critical', 'high', 'medium', 'low'] as const).map((sev) => (
            <div key={sev} className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  background: { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#3b82f6' }[sev],
                }}
              />
              <span className="text-xs text-slate-400">{severityConfig[sev].label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute right-3 top-3 z-[500] rounded-md bg-slate-850/90 px-2 py-1 text-[10px] text-slate-500 backdrop-blur-sm">
        Demo data
      </div>
    </div>
  );
}
