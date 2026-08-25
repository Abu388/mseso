'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Maximize } from 'lucide-react';
import { TILE_URL } from "@/lib/map-config";
import {
  fetchWorkerLocations,
  createWorkerMarkerIcon,
  createWorkerPopupHtml,
  WS_LOCATIONS_URL,
} from "@/services/map/workerLocations";
import type { WorkerLocationItem, WorkerLocationUpdateMessage } from "@/types/workerLocation";

const REGION_BOUNDS = L.latLngBounds([
  [1.0, 28.0],
  [17.0, 50.0],
]);
const ETHIOPIA_CENTER: [number, number] = [9.145, 40.4897];

interface TrackedWorkerMarker {
  marker: L.Marker;
  source: string;
}

interface LeafletMapInnerProps {
  origin: [number, number] | null;
  destination: [number, number] | null;
  originLabel?: string;
  destinationLabel?: string;
  riskLevel?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geometry?: any; 
  dates?: string;
  staffCount?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  safeRoutes?: any[];
  workerIds?: number[];
  tripId?: number;
}

export default function LeafletMapInner({
  origin,
  destination,
  originLabel,
  destinationLabel,
  riskLevel: _riskLevel,
  geometry,
  dates: _dates,
  staffCount: _staffCount,
  safeRoutes = [],
  workerIds = [],
  tripId,
}: LeafletMapInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.Layer[]>([]);
  const workerGroupRef = useRef<L.FeatureGroup | null>(null);
  const workerMarkersRef = useRef<Map<number, TrackedWorkerMarker>>(new Map());
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  // Initialize Map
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
      maxBoundsViscosity: 1.0,    // Solid boundary bounce
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: true,
      zoomAnimation: true,
      fadeAnimation: true,
    });

    // Add zoom controls to top-right
    L.control.zoom({ position: 'topright' }).addTo(m);

    // Primary Tile Layer with buffer caching and fast update settings
    const tileLayer = L.tileLayer(TILE_URL, {
      maxZoom: 19,
      minZoom: 6,
      keepBuffer: 8, // Keeps tiles across zoom levels to prevent blank flash
      updateWhenIdle: false,
      updateWhenZooming: true,
      attribution: '&copy; OpenStreetMap contributors',
    });

    // Fallback handler if custom tile server drops a tile during fast zoom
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
    setMapReady(true);

    // Draw initial markers and auto-zoom to the selected trip route
    renderLayers(m, true);

    // Handle container resizing smoothly
    const resizeObserver = new ResizeObserver(() => {
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 100);
    });
    resizeObserver.observe(container);

    return () => {
      setMapReady(false);
      resizeObserver.disconnect();
      m.remove();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (container as any)._leaflet_id;
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update dynamic route layers when routes/data change without resetting manual zoom
  useEffect(() => {
    if (!mapRef.current) return;
    renderLayers(mapRef.current, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin, destination, originLabel, destinationLabel, geometry, safeRoutes]);

  // Live Worker Locations for this specific trip
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const assignedWorkerIds = workerIds ?? [];
    if (assignedWorkerIds.length === 0) {
      if (workerGroupRef.current) {
        workerGroupRef.current.clearLayers();
      }
      workerMarkersRef.current.clear();
      return;
    }

    const tripWorkerIdsSet = new Set(assignedWorkerIds.map(Number));
    let isMounted = true;
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout | null = null;
    let reconcileInterval: NodeJS.Timeout | null = null;

    if (!workerGroupRef.current) {
      workerGroupRef.current = L.featureGroup().addTo(map);
    }
    const group = workerGroupRef.current;
    const markers = workerMarkersRef.current;

    const upsertWorkerMarker = (worker: WorkerLocationItem) => {
      if (!isMounted || !workerGroupRef.current) return;
      const workerId = Number(worker.worker_id);
      // ONLY plot workers that belong to this trip!
      if (!tripWorkerIdsSet.has(workerId)) return;

      const lat = Number(worker.latitude);
      const lng = Number(worker.longitude);
      if (isNaN(lat) || isNaN(lng)) return;

      const source = worker.source ?? "TRIP";
      const normalizedWorker: WorkerLocationItem = {
        ...worker,
        worker_id: workerId,
        latitude: lat,
        longitude: lng,
        source,
      };

      const existing = markers.get(workerId);
      if (existing) {
        existing.marker.setLatLng([lat, lng]);
        if (existing.source !== source) {
          existing.marker.setIcon(createWorkerMarkerIcon(workerId, source));
          existing.source = source;
        }
        existing.marker.setPopupContent(createWorkerPopupHtml(normalizedWorker));
      } else {
        const marker = L.marker([lat, lng], {
          icon: createWorkerMarkerIcon(workerId, source),
        });
        marker.bindPopup(createWorkerPopupHtml(normalizedWorker));
        marker.on("mouseover", function (this: L.Marker) {
          this.openPopup();
        });
        marker.on("mouseout", function (this: L.Marker) {
          this.closePopup();
        });
        marker.addTo(group);
        markers.set(workerId, { marker, source });
      }
    };

    // Reconcile function: fetches ALL active locations, filters client-side to this trip's workers,
    // and purges any expired or non-active markers
    const reconcileTripWorkers = async () => {
      try {
        const allLocations = await fetchWorkerLocations();
        if (!isMounted || !workerGroupRef.current) return;

        // Filter client-side: ONLY keep locations where worker_id is in this trip's worker_ids array
        const tripLocations = allLocations.filter((loc) =>
          tripWorkerIdsSet.has(Number(loc.worker_id))
        );
        const freshIds = new Set(tripLocations.map((loc) => Number(loc.worker_id)));

        // Remove markers for workers no longer active or no longer on this trip
        Array.from(markers.entries()).forEach(([id, tracked]) => {
          if (!freshIds.has(id)) {
            group.removeLayer(tracked.marker);
            markers.delete(id);
          }
        });

        // Upsert filtered trip locations
        tripLocations.forEach((loc) => {
          upsertWorkerMarker(loc);
        });
      } catch (err) {
        console.warn("[LeafletMapInner] Failed to reconcile trip worker locations:", err);
      }
    };

    // Initial load
    reconcileTripWorkers();

    // Periodic reconciliation timer (every 60s) to remove expired workers
    reconcileInterval = setInterval(reconcileTripWorkers, 60_000);

    // WebSocket for live updates
    const connectWs = () => {
      if (!isMounted) return;
      try {
        ws = new WebSocket(WS_LOCATIONS_URL);
        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data: WorkerLocationUpdateMessage = JSON.parse(event.data);
            if (
              data &&
              data.worker_id !== undefined &&
              data.latitude !== undefined &&
              data.longitude !== undefined
            ) {
              const workerId = Number(data.worker_id);
              // Only process updates if worker belongs to this trip
              if (tripWorkerIdsSet.has(workerId)) {
                upsertWorkerMarker({
                  worker_id: workerId,
                  latitude: Number(data.latitude),
                  longitude: Number(data.longitude),
                  source: data.source ?? "TRIP",
                  trip_id: data.trip_id,
                  expires_at: data.expires_at,
                  updated_at: data.updated_at ?? new Date().toISOString(),
                });
              }
            }
          } catch (e) {
            console.error("[LeafletMapInner] Error parsing worker location update:", e);
          }
        };

        ws.onclose = () => {
          if (!isMounted) return;
          reconnectTimeout = setTimeout(() => {
            if (isMounted) connectWs();
          }, 3000);
        };

        ws.onerror = (err) => {
          console.warn("[LeafletMapInner] WebSocket error:", err);
        };
      } catch (err) {
        console.warn("[LeafletMapInner] WebSocket init failed:", err);
        reconnectTimeout = setTimeout(() => {
          if (isMounted) connectWs();
        }, 3000);
      }
    };

    connectWs();

    return () => {
      isMounted = false;
      if (reconcileInterval) {
        clearInterval(reconcileInterval);
        reconcileInterval = null;
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      if (ws) {
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
        ws = null;
      }
      group.clearLayers();
      markers.clear();
    };
  }, [mapReady, workerIds, tripId]);

  // Handle Fullscreen Resize
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.invalidateSize();
      const timer = setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isFullscreen]);

  // Listen for fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen().catch((err) => console.log(err));
    } else {
      document.exitFullscreen();
    }
  };

  function renderLayers(map: L.Map, shouldFitBounds: boolean = false) {
    // Clear previous dynamic layers
    layersRef.current.forEach((layer) => {
      layer.remove();
    });
    layersRef.current = [];

    if (origin && destination) {
      const originIcon = L.divIcon({
        html: `<div style="width:30px;height:30px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 2px 10px rgba(59,130,246,0.5);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:50%;background:white;"></div></div>`,
        className: '',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const destIcon = L.divIcon({
        html: `<div style="width:30px;height:30px;border-radius:50%;background:#ef4444;border:3px solid white;box-shadow:0 2px 10px rgba(239,68,68,0.5);display:flex;align-items:center;justify-content:center;"><div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:8px solid white;margin-top:-2px;"></div></div>`,
        className: '',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const om = L.marker(origin, { icon: originIcon })
        .addTo(map)
        .bindPopup(`<b>Origin:</b> ${originLabel ?? 'Unknown'}`, { closeButton: false });

      const dm = L.marker(destination, { icon: destIcon })
        .addTo(map)
        .bindPopup(`<b>Destination:</b> ${destinationLabel ?? 'Unknown'}`, { closeButton: false });

      layersRef.current.push(om, dm);

      // 1. DRAW THE MAIN TRIP ROUTE (BLUE)
      if (geometry && geometry.type === 'LineString' && geometry.coordinates) {
        const pathCoords = geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);
        const polyline = L.polyline(pathCoords, {
          color: '#3b82f6',
          weight: 4,
          opacity: 0.6,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);
        layersRef.current.push(polyline);
      }

      // 2. DRAW THE SAFE ROUTES ON TOP
      if (safeRoutes && safeRoutes.length > 0) {
        safeRoutes.forEach((route) => {
          if (route.geometry && route.geometry.coordinates) {
            const pathCoords = route.geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);

            let routeColor = '#3b82f6';
            if (route.status_color === 'GREEN') routeColor = '#10b981';
            if (route.status_color === 'YELLOW') routeColor = '#f59e0b';
            if (route.status_color === 'RED') routeColor = '#ef4444';

            const polyline = L.polyline(pathCoords, {
              color: routeColor,
              weight: 5,
              opacity: 1,
              lineCap: 'round',
              lineJoin: 'round',
            }).addTo(map);

            polyline.bindPopup(`<b>Assigned Safe Route</b><br/>Status: ${route.status_color}`);
            layersRef.current.push(polyline);
          }
        });
      }

      // Automatically zoom into the route bounds on load/trip change
      if (shouldFitBounds) {
        const points: [number, number][] = [origin, destination];
        if (geometry && geometry.type === 'LineString' && Array.isArray(geometry.coordinates)) {
          geometry.coordinates.forEach((c: number[]) => points.push([c[1], c[0]]));
        }
        const bounds = L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 11 });
      }
    } else {
      if (shouldFitBounds) {
        map.setView(ETHIOPIA_CENTER, 6);
      }
    }
  }

  return (
    <div 
      ref={wrapperRef} 
      className={`relative bg-white w-full ${isFullscreen ? 'h-screen' : 'h-[380px]'} rounded-b-2xl overflow-hidden`}
    >
      {/* Fullscreen Button in top-left */}
      <button
        onClick={toggleFullScreen}
        className="absolute top-3 left-3 z-[400] bg-white border border-gray-200 p-2 rounded-xl shadow-md hover:bg-gray-50 transition-colors cursor-pointer"
        title="Toggle Fullscreen"
      >
        <Maximize className="size-4 text-slate-700" />
      </button>

      {/* Map Container */}
      <div 
        ref={containerRef} 
        className="w-full h-full z-0" 
      />

      {/* Origin/Destination overlay labels */}
      {origin && destination && (
        <div className="absolute bottom-3 left-3 right-3 z-10 flex gap-2 pointer-events-none">
          <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl px-3 py-2 shadow-lg flex-1 min-w-0 pointer-events-auto">
            <div className="size-7 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
              <MapPin className="size-3.5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold text-slate-400 uppercase">Origin</p>
              <p className="text-xs font-bold text-slate-800 truncate">{originLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl px-3 py-2 shadow-lg flex-1 justify-end min-w-0 pointer-events-auto">
            <div className="min-w-0 text-right">
              <p className="text-[9px] font-bold text-slate-400 uppercase">Destination</p>
              <p className="text-xs font-bold text-slate-800 truncate">{destinationLabel}</p>
            </div>
            <div className="size-7 rounded-full bg-red-500 flex items-center justify-center shrink-0">
              <Navigation className="size-3.5 text-white" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}