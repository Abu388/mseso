"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const MapContext = createContext<L.Map | null>(null);

// Layer components call this to get the live map instance
export const useMapInstance = () => useContext(MapContext);

interface MapCanvasProps {
  center?: [number, number];
  zoom?: number;
  className?: string;
  children?: ReactNode;
}

// Import this with next/dynamic + ssr:false — Leaflet needs `window`
export default function MapCanvas({
  center = [9.02, 38.75], // Addis Ababa
  zoom = 12,
  className = "h-full w-full",
  children,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const instance = L.map(containerRef.current).setView(center, zoom);
    setMap(instance);

    return () => {
      instance.remove();
      setMap(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {map && <MapContext.Provider value={map}>{children}</MapContext.Provider>}
    </div>
  );
}