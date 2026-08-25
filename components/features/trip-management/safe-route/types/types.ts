import type { GeocodeResult } from "@/types/map";

// Mirrors the backend's status_color enum — GREEN | YELLOW | RED
export type RouteStatus = "GREEN" | "YELLOW" | "RED";

export interface GeoJSONLineString {
  type: "LineString";
  coordinates: [number, number][];
}

// One entry per batch_id, as returned by GET /api/v1/maps/routes
export interface SafeRouteSegment {
  batch_id: string;
  status_color: RouteStatus;
  start_label: string;
  end_label: string;
  distance_km: number;
  duration_minutes: number;
  geometry: GeoJSONLineString;
  worker_ids: number[];
}

// Body of POST /api/v1/maps/assign-route (note: geojson_geometry here,
// geometry on the GET response)
export interface AssignRouteInput {
  trip_id: number; // Changed from worker_ids! The backend handles the rest.
  status_color: RouteStatus;
  start_label: string;
  end_label: string;
  distance_km: number;
  duration_minutes: number;
  geojson_geometry: GeoJSONLineString;
}
// Body of PATCH /api/v1/maps/routes/{batch_id}
export interface UpdateRouteInput {
  status_color?: RouteStatus;
  start_label?: string;
  end_label?: string;
}

// What OSRM computed for the currently selected start/end pair.
// coordinates are [lat, lon], Leaflet-ready — flip to [lon, lat] when
// building the GeoJSON payload.
export interface PlannedRoute {
  coordinates: [number, number][];
  distanceKm: number;
  durationMin: number;
}

// Wizard form state — nothing here is persisted until Save fires the
// assign-route mutation. `planning`/`routeError` track the OSRM plan for
// the selected start/end pair.
export interface RouteFormData {
  start: GeocodeResult | null;
  end: GeocodeResult | null;
  status_color: RouteStatus;
  worker_ids: number[];
  plannedRoute: PlannedRoute | null;
  planning: boolean;
  routeError: string | null;
}

export interface SafeRouteAssignmentProps {
  tripId: number; // We need to pass the new Trip ID into the component
  onComplete: (routes: SafeRouteSegment[]) => void;
  onSkip: () => void;
}
