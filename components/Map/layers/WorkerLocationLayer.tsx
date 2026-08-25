"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import {
  fetchWorkerLocations,
  createWorkerMarkerIcon,
  createWorkerPopupHtml,
  WS_LOCATIONS_URL,
} from "@/services/map/workerLocations";
import type { WorkerLocationItem, WorkerLocationUpdateMessage } from "@/types/workerLocation";

interface WorkerLocationLayerProps {
  visible?: boolean;
  reconcileIntervalMs?: number;
}

interface TrackedMarker {
  marker: L.Marker;
  source: string;
}

export function WorkerLocationLayer({
  visible = true,
  reconcileIntervalMs = 60_000,
}: WorkerLocationLayerProps) {
  const map = useMap();
  const markersRef = useRef<Map<number, TrackedMarker>>(new Map());
  const groupRef = useRef<L.FeatureGroup | null>(null);

  useEffect(() => {
    let isMounted = true;
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout | null = null;
    let reconcileInterval: NodeJS.Timeout | null = null;

    const group = L.featureGroup().addTo(map);
    groupRef.current = group;
    const markers = markersRef.current;

    const upsertWorkerMarker = (worker: WorkerLocationItem) => {
      if (!isMounted || !groupRef.current) return;
      const { worker_id, latitude, longitude, source = "TRIP" } = worker;
      const lat = Number(latitude);
      const lng = Number(longitude);

      if (isNaN(lat) || isNaN(lng)) {
        return;
      }

      const normalizedWorker: WorkerLocationItem = {
        ...worker,
        latitude: lat,
        longitude: lng,
        source,
      };

      const existing = markers.get(worker_id);
      if (existing) {
        // Update position
        existing.marker.setLatLng([lat, lng]);
        // Update icon/color if source changed
        if (existing.source !== source) {
          existing.marker.setIcon(createWorkerMarkerIcon(worker_id, source));
          existing.source = source;
        }
        // Update popup
        existing.marker.setPopupContent(createWorkerPopupHtml(normalizedWorker));
      } else {
        // Create new marker
        const marker = L.marker([lat, lng], {
          icon: createWorkerMarkerIcon(worker_id, source),
        });
        marker.bindPopup(createWorkerPopupHtml(normalizedWorker));
        marker.on("mouseover", function (this: L.Marker) {
          this.openPopup();
        });
        marker.on("mouseout", function (this: L.Marker) {
          this.closePopup();
        });
        marker.addTo(group);
        markers.set(worker_id, { marker, source });
      }
    };

    // Reconcile function: removes markers not present in the fresh server response
    const reconcileWorkerLocations = async () => {
      try {
        const freshLocations = await fetchWorkerLocations();
        if (!isMounted || !groupRef.current) return;

        const freshIds = new Set(freshLocations.map((loc) => Number(loc.worker_id)));

        // Remove expired/missing markers
        Array.from(markers.entries()).forEach(([id, tracked]) => {
          if (!freshIds.has(id)) {
            group.removeLayer(tracked.marker);
            markers.delete(id);
          }
        });

        // Upsert fresh locations
        freshLocations.forEach((loc) => {
          upsertWorkerMarker(loc);
        });
      } catch (err) {
        console.warn("[WorkerLocationLayer] Failed to reconcile worker locations:", err);
      }
    };

    // 1. Initial seed fetch on mount
    reconcileWorkerLocations();

    // 2. Periodic reconciliation timer to purge expired markers
    reconcileInterval = setInterval(reconcileWorkerLocations, reconcileIntervalMs);

    // 3. Open WebSocket connection and listen for live location updates
    const connectWs = () => {
      if (!isMounted) return;

      try {
        ws = new WebSocket(WS_LOCATIONS_URL);

        ws.onopen = () => {
          // Connection open
        };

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
              upsertWorkerMarker({
                worker_id: Number(data.worker_id),
                latitude: Number(data.latitude),
                longitude: Number(data.longitude),
                source: data.source ?? "TRIP",
                trip_id: data.trip_id,
                expires_at: data.expires_at,
                updated_at: data.updated_at ?? new Date().toISOString(),
              });
            }
          } catch (e) {
            console.error("[WorkerLocationLayer] Failed to parse incoming location update:", e);
          }
        };

        ws.onerror = (err) => {
          console.warn("[WorkerLocationLayer] WebSocket encountered an error:", err);
        };

        ws.onclose = () => {
          if (!isMounted) return;
          // Attempt reconnection after 3s delay
          reconnectTimeout = setTimeout(() => {
            if (isMounted) {
              connectWs();
            }
          }, 3000);
        };
      } catch (err) {
        console.warn("[WorkerLocationLayer] Failed to initialize WebSocket:", err);
        reconnectTimeout = setTimeout(() => {
          if (isMounted) {
            connectWs();
          }
        }, 3000);
      }
    };

    connectWs();

    // 4. Cleanup on unmount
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
      map.removeLayer(group);
      markers.clear();
      groupRef.current = null;
    };
  }, [map, reconcileIntervalMs]);

  // Handle visibility toggling
  useEffect(() => {
    if (!groupRef.current || !map) return;
    if (visible) {
      if (!map.hasLayer(groupRef.current)) {
        map.addLayer(groupRef.current);
      }
    } else {
      if (map.hasLayer(groupRef.current)) {
        map.removeLayer(groupRef.current);
      }
    }
  }, [map, visible]);

  return null;
}

export default WorkerLocationLayer;
