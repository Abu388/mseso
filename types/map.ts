export interface LatLng {
  lat: number;
  lon: number;
}

export interface GeocodeResult {
  placeId: number;
  displayName: string;
  lat: number;
  lon: number;
}

export interface RouteResult {
  coordinates: [number, number][]; // [lat, lon] pairs, ready for Leaflet
  distanceMeters: number;
  durationSeconds: number;
}

// Matches what the admin dashboard will eventually draw/save
export interface HazardZone {
  id: string;
  label: string;
  severity: "high" | "med" | "low";
  kind: "circle" | "polygon";
  center?: [number, number]; // circle only
  radius?: number; // circle only, meters
  latlngs?: [number, number][]; // polygon only
}

// Admin-drawn advisory line, colored by risk level
export interface SafeRoute {
  id: string;
  label: string;
  status: "green" | "yellow" | "red";
  points: [number, number][];
}

export interface WorkerLocation {
  id: string;
  name: string;
  position: [number, number];
  online: boolean; // false = showing last-known position
  lastSeen: string; // ISO timestamp
}