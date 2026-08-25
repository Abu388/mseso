// frontend/types/trip.ts

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface GeoJSONLineString {
  type: "LineString";
  coordinates: [number, number][]; // [longitude, latitude]
}

export interface AssignableUser {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
}

// 1. The main Trip object returned by GET /api/v1/trips
export interface Trip {
  id: number;
  title: string;
  description: string | null;
  start_label: string;
  end_label: string;
  start_date: string;
  end_date: string;
  risk_level: RiskLevel;
  worker_ids: number[];
  geometry?: GeoJSONLineString | Record<string, unknown> | null;
}

// 2. The exact payload required for POST /api/v1/trips (TripCreate schema)
export interface TripCreateInput {
  admin_id: number;
  title: string;
  description?: string | null;
  start_label: string;
  end_label: string;
  start_date: string;
  end_date: string;
  risk_level: RiskLevel;
  worker_ids: number[];
  geojson_geometry: GeoJSONLineString | Record<string, unknown>;
}

// 3. The exact payload required for PATCH /api/v1/trips/{trip_id} (TripUpdate schema)
export interface TripUpdateInput {
  title?: string;
  description?: string | null;
  start_label?: string;
  end_label?: string;
  start_date?: string;
  end_date?: string;
  risk_level?: RiskLevel;
  worker_ids?: number[];
  geojson_geometry?: GeoJSONLineString | Record<string, unknown>;
}