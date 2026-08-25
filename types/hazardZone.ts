import type { GeoJSONPolygon } from "@/lib/geo";

export type HazardSeverity = "HIGH" | "MEDIUM" | "LOW";

export interface HazardZone {
  id: number;
  title: string;
  severity: HazardSeverity;
  geometry: GeoJSONPolygon;
}

export interface CreateHazardZoneInput {
  admin_id: number;
  title: string;
  severity: HazardSeverity;
  geojson_geometry: GeoJSONPolygon;
}

export interface UpdateHazardZoneInput {
  title?: string;
  severity?: HazardSeverity;
}