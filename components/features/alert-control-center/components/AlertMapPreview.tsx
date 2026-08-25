'use client';

import { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TILE_URL } from '@/lib/map-config';

function createAlertIcon(priority: string): L.DivIcon {
  const color =
    priority === 'Critical' ? '#ef4444' : priority === 'Major' ? '#F87171' : priority === 'Minor' ? '#10B981' : '#0EA5E9';
  return L.divIcon({
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    html: `<span style="
      display:block;
      width:20px;
      height:20px;
      border-radius:50%;
      background:${color};
      box-shadow:0 0 0 4px ${color}33, 0 2px 8px rgba(0,0,0,0.3);
    "/>`,
  });
}

interface AlertMapPreviewProps {
  latitude: number;
  longitude: number;
  incidentTitle: string;
  incidentBody: string;
  timestamp: string;
  priority: string;
  status: string;
}

export function AlertMapPreview({
  latitude,
  longitude,
  incidentTitle,
  incidentBody,
  timestamp,
  priority,
  status,
}: AlertMapPreviewProps) {
  const [hovered, setHovered] = useState(false);

  const priorityColor =
    priority === 'Critical'
      ? 'bg-red-500 text-white'
      : priority === 'Major'
      ? 'bg-amber-400 text-slate-900'
      : priority === 'Minor'
      ? 'bg-emerald-500 text-white'
      : 'bg-sky-500 text-white';

  return (
    <div
      className="relative w-full h-full"
      onMouseLeave={() => setHovered(false)}
    >
      <MapContainer
        center={[latitude, longitude]}
        zoom={14}
        scrollWheelZoom={false}
        dragging={true}
        className="w-full h-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url={TILE_URL} />
        <Marker
          position={[latitude, longitude]}
          icon={createAlertIcon(priority)}
          eventHandlers={{
            mouseover: () => setHovered(true),
          }}
        />
      </MapContainer>

      {hovered && (
        <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200 shadow-lg p-3 z-[1000] animate-in fade-in duration-150">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <p className="text-xs font-bold text-slate-900 leading-tight">{incidentTitle}</p>
            <span className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold ${priorityColor}`}>
              {priority}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed line-clamp-2">{incidentBody}</p>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="text-[9px] text-slate-400">{timestamp}</span>
            <span className="text-[9px] text-slate-300">|</span>
            <span className="text-[9px] text-slate-500 font-medium">{status}</span>
          </div>
        </div>
      )}
    </div>
  );
}
