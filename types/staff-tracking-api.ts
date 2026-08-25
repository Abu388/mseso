export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    cursor?: string;
    hasNext?: boolean;
  };
}

export interface ApiStaffMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  lastUpdate: string;
  status: 'Online' | 'On Trip' | 'Offline';
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface ApiTripTelemetry {
  staffId: string;
  staffName: string;
  distanceCoveredKm: number;
  durationFormatted: string;
  lastUpdateAgo: string;
}

export interface ApiGeofenceAlert {
  id: string;
  message: string;
  timestamp: string;
  severity: 'high' | 'medium' | 'low';
}

export interface ApiGeofenceZone {
  id: string;
  name: string;
  center: [number, number];
  radius: number;
  type: 'restricted' | 'warning';
}

export interface ApiHistoricalTrip {
  id: string;
  date: string;
  duration: string;
  distance: string;
  origin: string;
  destination: string;
}
