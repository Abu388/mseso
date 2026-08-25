"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useMapInstance } from "../MapCanvas";
import { tileUrlTemplate } from "@/services/map/tiles";

export default function TileLayer() {
  const map = useMapInstance();

  useEffect(() => {
    if (!map) return;
    const layer = L.tileLayer(tileUrlTemplate(), {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    });
    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map]);

  return null;
}