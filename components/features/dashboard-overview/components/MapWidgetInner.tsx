'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapLocationPoint, MapLayerKey } from '@/types/dashboard';
import { useEffect } from 'react';
import { TILE_URL } from '@/lib/map-config';

import { HazardDrawControl } from '@/components/Map/controls/HazardDrawControl';
import { HazardZoneLayer } from '@/components/Map/layers/HazardZoneLayer';
import { WorkerLocationLayer } from '@/components/Map/layers/WorkerLocationLayer';

interface MapWidgetProps {
  locationPoints: MapLocationPoint[];
  activeLayers: Record<MapLayerKey, boolean>;
}

const REGION_BOUNDS = L.latLngBounds([
  [1.0, 28.0],
  [17.0, 50.0],
]);
const ETHIOPIA_CENTER: [number, number] = [9.145, 40.4897];

const DOT_COLOR_HEX: Record<string, string> = {
  'bg-red-500': '#ef4444',
  'bg-blue-500': '#3b82f6',
  'bg-yellow-500': '#eab308',
  'bg-green-500': '#22c55e',
  'bg-purple-600': '#9333ea',
  'bg-orange-500': '#f97316',
  'bg-pink-500': '#ec4899',
  'bg-cyan-500': '#06b6d4',
  'bg-teal-500': '#14b8a6',
  'bg-indigo-500': '#6366f1',
};

function createDotIcon(color: string): L.DivIcon {
  const hex = DOT_COLOR_HEX[color] ?? '#6b7280';
  return L.divIcon({
    className: '',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
    html: `<span style="
      display:block;
      width:14px;
      height:14px;
      border-radius:50%;
      background:${hex};
      box-shadow:0 0 0 4px rgba(255,255,255,0.8), 0 2px 6px rgba(0,0,0,0.3);
    "/>`,
  });
}

function FitBounds({ points }: { points: MapLocationPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, points]);
  return null;
}

function ResizeHandler() {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    const initialTimeout = setTimeout(() => map.invalidateSize(), 100);
    return () => {
      observer.disconnect();
      clearTimeout(initialTimeout);
    };
  }, [map]);
  return null;
}

const MapWidgetInner = ({ locationPoints, activeLayers }: MapWidgetProps) => {
  const filteredPoints = locationPoints.filter((point) => activeLayers[point.type]);

  return (
    <div className="w-full h-[350px] sm:h-[450px] lg:h-[620px] rounded-2xl sm:rounded-3xl relative overflow-hidden border border-gray-200 shadow-sm">
      <MapContainer
        center={ETHIOPIA_CENTER}
        zoom={6}
        minZoom={6}
        maxBounds={REGION_BOUNDS}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        className="w-full h-full"
        zoomControl={false}
      >
        <ResizeHandler />
        <ZoomControl position="bottomleft" />

        <HazardDrawControl />
        <HazardZoneLayer />
        <WorkerLocationLayer visible={activeLayers?.staff ?? true} />

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url={TILE_URL}
        />

        {filteredPoints.length > 0 && <FitBounds points={filteredPoints} />}

        {filteredPoints.map((point) => (
          <Marker
            key={point.id}
            position={[point.lat, point.lng]}
            icon={createDotIcon(point.dotColor)}
          >
            <Popup>
              <span className="text-sm font-medium">{point.label}</span>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export { MapWidgetInner as MapWidget };