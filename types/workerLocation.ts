export type WorkerLocationSource = "TRIP" | "SELF_REPORT" | string;

export interface WorkerLocationItem {
  worker_id: number;
  latitude: number;
  longitude: number;
  source: WorkerLocationSource;
  trip_id?: number | null;
  expires_at?: string | null;
  updated_at?: string | null;
}

export interface WorkerLocationUpdateMessage {
  event: "LOCATION_UPDATE" | string;
  worker_id: number;
  latitude: number;
  longitude: number;
  source: WorkerLocationSource;
  trip_id?: number | null;
  expires_at?: string | null;
  updated_at?: string | null;
}
