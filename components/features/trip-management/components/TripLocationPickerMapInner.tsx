'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Maximize, Navigation, MapPin, Loader2, AlertCircle, Check } from 'lucide-react';
import { TILE_URL } from '@/lib/map-config';
import { cn } from '@/lib/utils';
import type { GeocodeResult } from '@/types/map';

const REGION_BOUNDS = L.latLngBounds([
  [1.0, 28.0],
  [17.0, 50.0],
]);
const ETHIOPIA_CENTER: [number, number] = [9.145, 40.4897];

export interface TripLocationPickerMapInnerProps {
  origin: GeocodeResult | null;
  destination: GeocodeResult | null;
  activePinning: 'origin' | 'destination' | null;
  onPinPoint: (type: 'origin' | 'destination', coords: { lat: number; lon: number }) => void;
  onSetActivePinning: (type: 'origin' | 'destination' | null) => void;
  routeCoordinates?: [number, number][] | null;
  isCalculatingRoute?: boolean;
  routeError?: string | null;
}

export default function TripLocationPickerMapInner({
  origin,
  destination,
  activePinning,
  onPinPoint,
  onSetActivePinning,
  routeCoordinates,
  isCalculatingRoute,
  routeError,
}: TripLocationPickerMapInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.Layer[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  // Keep refs for event handlers and update them inside useEffect
  const activePinningRef = useRef(activePinning);
  const onPinPointRef = useRef(onPinPoint);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);

  useEffect(() => {
    activePinningRef.current = activePinning;
    onPinPointRef.current = onPinPoint;
    originRef.current = origin;
    destinationRef.current = destination;
  }, [activePinning, onPinPoint, origin, destination]);

  // Update cursor directly without modifying React className on the Leaflet container
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.cursor = activePinning ? 'crosshair' : '';
    }
  }, [activePinning]);

  const renderMapLayers = useCallback(
    (
      map: L.Map,
      orig: GeocodeResult | null,
      dest: GeocodeResult | null,
      coords: [number, number][] | null | undefined,
      fitBoundsOnLoad: boolean
    ) => {
      // Clear previous overlay layers (markers & route polyline)
      layersRef.current.forEach((layer) => layer.remove());
      layersRef.current = [];

      const boundsPoints: [number, number][] = [];

      // 1. Origin Marker (Blue)
      if (orig) {
        const originIcon = L.divIcon({
          html: `
            <div style="position:relative;display:flex;align-items:center;justify-content:center;">
              <div style="width:30px;height:30px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 2px 10px rgba(59,130,246,0.6);display:flex;align-items:center;justify-content:center;cursor:grab;">
                <div style="width:8px;height:8px;border-radius:50%;background:white;"></div>
              </div>
              <span style="position:absolute;top:-22px;background:#1e293b;color:white;font-size:10px;font-weight:700;padding:2px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.3);pointer-events:none;">Start</span>
            </div>
          `,
          className: '',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const originMarker = L.marker([orig.lat, orig.lon], {
          icon: originIcon,
          draggable: true,
          zIndexOffset: 1000,
        })
          .addTo(map)
          .bindPopup(`<b>Start Location:</b><br/>${orig.displayName}`, { closeButton: false });

        originMarker.on('dragend', (e) => {
          const target = e.target as L.Marker;
          const latLng = target.getLatLng();
          onPinPointRef.current('origin', { lat: latLng.lat, lon: latLng.lng });
        });

        layersRef.current.push(originMarker);
        boundsPoints.push([orig.lat, orig.lon]);
      }

      // 2. Destination Marker (Red)
      if (dest) {
        const destIcon = L.divIcon({
          html: `
            <div style="position:relative;display:flex;align-items:center;justify-content:center;">
              <div style="width:30px;height:30px;border-radius:50%;background:#ef4444;border:3px solid white;box-shadow:0 2px 10px rgba(239,68,68,0.6);display:flex;align-items:center;justify-content:center;cursor:grab;">
                <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:8px solid white;margin-top:-2px;"></div>
              </div>
              <span style="position:absolute;top:-22px;background:#1e293b;color:white;font-size:10px;font-weight:700;padding:2px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.3);pointer-events:none;">End</span>
            </div>
          `,
          className: '',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const destMarker = L.marker([dest.lat, dest.lon], {
          icon: destIcon,
          draggable: true,
          zIndexOffset: 1000,
        })
          .addTo(map)
          .bindPopup(`<b>End Location:</b><br/>${dest.displayName}`, { closeButton: false });

        destMarker.on('dragend', (e) => {
          const target = e.target as L.Marker;
          const latLng = target.getLatLng();
          onPinPointRef.current('destination', { lat: latLng.lat, lon: latLng.lng });
        });

        layersRef.current.push(destMarker);
        boundsPoints.push([dest.lat, dest.lon]);
      }

      // 3. Real OSRM Road Route Line (Blue)
      if (coords && coords.length > 0) {
        const polyline = L.polyline(coords, {
          color: '#3b82f6',
          weight: 4,
          opacity: 0.85,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);

        polyline.bindPopup('<b>Planned Road Route</b><br/>Road-following path generated by OSRM');
        layersRef.current.push(polyline);
        coords.forEach((pt) => boundsPoints.push(pt));
      }

      // Auto-fit bounds if we have points
      if (boundsPoints.length >= 2) {
        const bounds = L.latLngBounds(boundsPoints);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
      } else if (boundsPoints.length === 1 && fitBoundsOnLoad) {
        map.setView(boundsPoints[0], 11);
      }
    },
    []
  );

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // Clear any previous Leaflet container state
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (container as any)._leaflet_id;

    const initialCenter = origin
      ? ([origin.lat, origin.lon] as [number, number])
      : destination
      ? ([destination.lat, destination.lon] as [number, number])
      : ETHIOPIA_CENTER;

    const initialZoom = origin || destination ? 9 : 6;

    const m = L.map(container, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 6,
      maxBounds: REGION_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: true,
      zoomAnimation: true,
      fadeAnimation: true,
    });

    // Add zoom controls to top-right
    L.control.zoom({ position: 'topright' }).addTo(m);

    // Primary Tile Layer matching project map configuration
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
    setMapReady(true);

    // Map Click Listener
    m.on('click', (e: L.LeafletMouseEvent) => {
      const lat = e.latlng.lat;
      const lon = e.latlng.lng;

      if (activePinningRef.current === 'origin') {
        onPinPointRef.current('origin', { lat, lon });
      } else if (activePinningRef.current === 'destination') {
        onPinPointRef.current('destination', { lat, lon });
      } else {
        // Fallback: if no active pinning is selected, fill whichever is missing
        if (!originRef.current) {
          onPinPointRef.current('origin', { lat, lon });
        } else if (!destinationRef.current) {
          onPinPointRef.current('destination', { lat, lon });
        } else {
          // If both exist and user clicks without active selection, update origin
          onPinPointRef.current('origin', { lat, lon });
        }
      }
    });

    // Render initial layers
    renderMapLayers(m, origin, destination, routeCoordinates, true);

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

  // Update dynamic layers whenever origin, destination, or route changes
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    renderMapLayers(mapRef.current, origin, destination, routeCoordinates, false);
  }, [origin, destination, routeCoordinates, mapReady, renderMapLayers]);

  // Handle Fullscreen toggle
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.invalidateSize();
      const timer = setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isFullscreen]);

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

  return (
    <div
      id="trip-location-picker-map"
      ref={wrapperRef}
      className={cn(
        'relative bg-white w-full border border-gray-200 rounded-2xl overflow-hidden shadow-sm transition-all',
        isFullscreen ? 'h-screen' : 'h-[380px]'
      )}
    >
      {/* Top Left Toolbar */}
      <div className="absolute top-3 left-3 z-[400] flex items-center gap-2">
        <button
          type="button"
          onClick={toggleFullScreen}
          className="bg-white/95 backdrop-blur-sm border border-gray-200 p-2 rounded-xl shadow-md hover:bg-gray-50 transition-colors cursor-pointer"
          title="Toggle Fullscreen"
        >
          <Maximize className="size-4 text-slate-700" />
        </button>

        {/* Pinning Target Selector Buttons */}
        <div className="flex items-center bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-1 shadow-md gap-1">
          <button
            type="button"
            onClick={() => onSetActivePinning(activePinning === 'origin' ? null : 'origin')}
            className={cn(
              'px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer',
              activePinning === 'origin'
                ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/30'
                : 'text-slate-700 hover:bg-gray-100'
            )}
          >
            <MapPin className="size-3.5" />
            <span>Pin Start</span>
            {origin && <Check className="size-3 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => onSetActivePinning(activePinning === 'destination' ? null : 'destination')}
            className={cn(
              'px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer',
              activePinning === 'destination'
                ? 'bg-red-600 text-white shadow-sm ring-2 ring-red-600/30'
                : 'text-slate-700 hover:bg-gray-100'
            )}
          >
            <Navigation className="size-3.5" />
            <span>Pin End</span>
            {destination && <Check className="size-3 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Top Center Active Pinning Helper Banner */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[400] pointer-events-none max-w-[90%]">
        {activePinning === 'origin' && (
          <div className="bg-blue-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2 animate-bounce">
            <MapPin className="size-3.5" />
            <span>Click anywhere on the map to set Start Location</span>
          </div>
        )}
        {activePinning === 'destination' && (
          <div className="bg-red-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2 animate-bounce">
            <Navigation className="size-3.5" />
            <span>Click anywhere on the map to set End Location</span>
          </div>
        )}
        {activePinning === null && isCalculatingRoute && (
          <div className="bg-slate-900/90 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2">
            <Loader2 className="size-3.5 animate-spin text-blue-400" />
            <span>Calculating OSRM road route...</span>
          </div>
        )}
        {activePinning === null && !isCalculatingRoute && routeError && (
          <div className="bg-red-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2">
            <AlertCircle className="size-3.5" />
            <span>No drivable route found</span>
          </div>
        )}
      </div>

      {/* Map Container - static className to prevent React DOM diffing from clearing Leaflet CSS classes */}
      <div
        ref={containerRef}
        className="w-full h-full z-0"
      />

      {/* Bottom Summary Bar for Active Locations */}
      {(origin || destination) && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] flex gap-2 pointer-events-none">
          {origin && (
            <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl px-3 py-1.5 shadow-md flex-1 min-w-0 pointer-events-auto">
              <div className="size-6 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                <MapPin className="size-3 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Start Point</p>
                <p className="text-xs font-bold text-slate-800 truncate">{origin.displayName}</p>
              </div>
            </div>
          )}

          {destination && (
            <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl px-3 py-1.5 shadow-md flex-1 justify-end min-w-0 pointer-events-auto text-right">
              <div className="min-w-0">
                <p className="text-[9px] font-bold text-slate-400 uppercase">End Point</p>
                <p className="text-xs font-bold text-slate-800 truncate">{destination.displayName}</p>
              </div>
              <div className="size-6 rounded-full bg-red-500 flex items-center justify-center shrink-0">
                <Navigation className="size-3 text-white" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
