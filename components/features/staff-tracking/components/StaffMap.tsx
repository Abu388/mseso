'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { StaffMember, GeofenceZone, HistoricalTrip } from '@/types/staff-tracking';
import { MapPinOff } from 'lucide-react';
import { TILE_URL } from '@/lib/map-config';

const REGION_BOUNDS = L.latLngBounds([
  [1.0, 28.0],
  [17.0, 50.0],
]);
const ETHIOPIA_CENTER: [number, number] = [9.145, 40.4897];

interface StaffMapProps {
  staff: StaffMember[];
  selectedStaffId: string;
  zones: GeofenceZone[];
  historyMap: Record<string, HistoricalTrip[]>;
  onSelectStaff: (id: string) => void;
}

export default function StaffMap({ staff, selectedStaffId, zones, historyMap, onSelectStaff }: StaffMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.Layer[]>([]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // Clear any previous Leaflet container state
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (container as any)._leaflet_id;

    const m = L.map(container, {
      center: ETHIOPIA_CENTER,
      zoom: 6,
      minZoom: 6,                 // Limited zoom out matching dashboard-overview
      maxBounds: REGION_BOUNDS,   // Locks panning to Ethiopia region
      maxBoundsViscosity: 1.0,    // Solid bounce boundary
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: true,
      zoomAnimation: true,
      fadeAnimation: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(m);

    const tileLayer = L.tileLayer(TILE_URL, {
      maxZoom: 19,
      minZoom: 6,
      keepBuffer: 8,
      updateWhenIdle: false,
      updateWhenZooming: true,
      attribution: '&copy; OpenStreetMap contributors',
    });

    tileLayer.on('tileerror', (error) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const coords = (error as any).coords;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tileImg = (error as any).tile as HTMLImageElement | undefined;
      if (coords && tileImg && !tileImg.dataset.retried) {
        tileImg.dataset.retried = 'true';
        tileImg.src = `https://tile.openstreetmap.org/${coords.z}/${coords.x}/${coords.y}.png`;
      }
    });

    tileLayer.addTo(m);
    mapRef.current = m;

    updateLayers(m, true);

    const resizeObserver = new ResizeObserver(() => {
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 100);
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      m.remove();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (container as any)._leaflet_id;
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    updateLayers(mapRef.current, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staff, selectedStaffId, zones]);

  function updateLayers(map: L.Map, shouldFitBounds: boolean = false) {
    layersRef.current.forEach((layer) => {
      layer.remove();
    });
    layersRef.current = [];

    // Render geo-fence zones
    zones.forEach((zone) => {
      const color = zone.type === 'restricted' ? '#ef4444' : '#f59e0b';
      const fillColor = zone.type === 'restricted' ? '#fca5a5' : '#fcd34d';
      const circle = L.circle(zone.center, {
        radius: zone.radius,
        color,
        fillColor,
        fillOpacity: 0.12,
        weight: 2,
        dashArray: zone.type === 'restricted' ? '6, 4' : '8, 6',
      }).addTo(map).bindPopup(`<b>${zone.name}</b><br/>Type: ${zone.type}`, { closeButton: false });
      layersRef.current.push(circle);
    });

    // Render staff markers
    const markers: L.Marker[] = [];

    staff.forEach((s) => {
      const isSelected = s.id === selectedStaffId;
      const statusColor =
        s.status === 'Online' ? '#22c55e' : s.status === 'On Trip' ? '#f59e0b' : '#94a3b8';
      const statusDot = s.status === 'Online' ? '#22c55e' : s.status === 'On Trip' ? '#f59e0b' : '#94a3b8';
      const history = historyMap[s.id] ?? [];
      const lastTrip = history[0] ?? null;

      const size = isSelected ? 36 : 28;
      const icon = L.divIcon({
        html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${statusColor};border:${isSelected ? 3 : 2}px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.2s;">
          <span style="color:white;font-size:${isSelected ? 11 : 9}px;font-weight:700;">${s.initials}</span>
        </div>`,
        className: '',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const tripHtml = lastTrip
        ? `<div style="margin-top:6px;padding:5px 7px;background:#f8fafc;border-radius:6px;border:1px solid #e2e8f0;">
            <div style="display:flex;align-items:center;gap:4px;margin-bottom:2px;">
              <span style="font-size:9px;color:#94a3b8;font-weight:600;">LAST TRIP</span>
            </div>
            <div style="display:flex;align-items:center;gap:4px;font-size:10px;color:#475569;">
              <span style="color:#3b82f6;">●</span>
              <span style="font-weight:600;">${lastTrip.origin}</span>
              <span style="color:#cbd5e1;">→</span>
              <span style="font-weight:600;">${lastTrip.destination}</span>
            </div>
            <div style="display:flex;gap:8px;margin-top:2px;font-size:9px;color:#94a3b8;">
              <span>${lastTrip.distance}</span>
              <span>•</span>
              <span>${lastTrip.duration}</span>
              <span>•</span>
              <span>${lastTrip.date}</span>
            </div>
          </div>`
        : '';

      const popupHtml = `
        <div style="min-width:180px;padding:2px;">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
            <div style="width:8px;height:8px;border-radius:50%;background:${statusDot};flex-shrink:0;"></div>
            <div>
              <p style="font-weight:700;font-size:12px;color:#1e293b;line-height:1.2;">${s.name}</p>
              <p style="font-size:10px;color:#64748b;">${s.role}</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:4px;font-size:9px;color:#94a3b8;margin-bottom:2px;">
            <span style="font-weight:600;color:${statusDot};">${s.status}</span>
            <span>•</span>
            <span>${s.lastUpdate}</span>
          </div>
          ${tripHtml}
        </div>`;

      const marker = L.marker([s.coordinates.lat, s.coordinates.lng], { icon })
        .addTo(map)
        .bindPopup(popupHtml, { closeButton: false, offset: [0, -size / 2 + 4] })
        .on('mouseover', function (this: L.Marker) { this.openPopup(); })
        .on('mouseout', function (this: L.Marker) { this.closePopup(); })
        .on('click', () => onSelectStaff(s.id));

      layersRef.current.push(marker);
      markers.push(marker);
    });

    // Fit bounds to markers if requested on initial load
    if (shouldFitBounds && markers.length > 0) {
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.1), { maxZoom: 10 });
    }
  }

  return (
    <div className="relative h-full min-h-[500px] rounded-2xl overflow-hidden">
      <div ref={containerRef} className="w-full h-full rounded-2xl z-0" />

      {/* Empty state overlay when no staff data */}
      {staff.length === 0 && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-2xl">
          <div className="text-center">
            <MapPinOff className="size-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">No staff to display</p>
            <p className="text-xs text-slate-400 mt-1">Staff locations will appear here when available</p>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl px-3 py-2.5 shadow-lg">
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Legend</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-medium text-slate-600">Online</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-amber-500" />
            <span className="text-[10px] font-medium text-slate-600">On Trip</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-slate-400" />
            <span className="text-[10px] font-medium text-slate-600">Offline</span>
          </div>
          <div className="h-px bg-gray-200 my-1" />
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm border border-red-400 bg-red-200/40" />
            <span className="text-[10px] font-medium text-slate-600">Restricted</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm border border-amber-400 bg-amber-200/40" />
            <span className="text-[10px] font-medium text-slate-600">Warning</span>
          </div>
        </div>
      </div>

      {/* Staff count badge */}
      <div className="absolute top-3 right-14 z-10 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg px-2.5 py-1.5 shadow-lg">
        <span className="text-[10px] font-bold text-slate-600">{staff.length} staff tracked</span>
      </div>
    </div>
  );
}
