export type StaffStatus = 'Online' | 'On Trip' | 'Offline';

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  lastUpdate: string;
  status: StaffStatus;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface TripTelemetry {
  staffId: string;
  staffName: string;
  distanceCoveredKm: number;
  durationFormatted: string;
  lastUpdateAgo: string;
}

export interface GeofenceAlert {
  id: string;
  message: string;
  timestamp: string;
  severity: 'high' | 'medium' | 'low';
}

export interface GeofenceZone {
  id: string;
  name: string;
  center: [number, number];
  radius: number;
  type: 'restricted' | 'warning';
}

export interface HistoricalTrip {
  id: string;
  date: string;
  duration: string;
  distance: string;
  origin: string;
  destination: string;
}

export interface StaffTrackingData {
  staff: StaffMember[];
  telemetryMap: Record<string, TripTelemetry>;
  alerts: GeofenceAlert[];
  zones: GeofenceZone[];
  historyMap: Record<string, HistoricalTrip[]>;
}
