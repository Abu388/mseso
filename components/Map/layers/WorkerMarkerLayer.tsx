"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMapInstance } from "../MapCanvas";
import type { WorkerLocation } from "@/types/map";

// Blue dot for live/online, gray for last-known position
function markerIcon(online: boolean) {
  const color = online ? "#4a90e2" : "#9a9a9a";
  return L.divIcon({
    className: "",
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 0 0 3px rgba(0,0,0,0.15)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

interface Props {
  workers: WorkerLocation[];
}

export default function WorkerMarkerLayer({ workers }: Props) {
  const map = useMapInstance();

  useEffect(() => {
    if (!map) return;
    const group = L.featureGroup().addTo(map);

    workers.forEach((worker) => {
      const marker = L.marker(worker.position, { icon: markerIcon(worker.online) });
      const status = worker.online ? "Live" : `Last seen ${new Date(worker.lastSeen).toLocaleString()}`;
      marker.bindPopup(`<b>${worker.name}</b><br/>${status}`);
      marker.addTo(group);
    });

    return () => {
      map.removeLayer(group);
    };
  }, [map, workers]);

  return null;
}