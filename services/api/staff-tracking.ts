import { apiClient } from '@/lib/api';
import type {
  ApiResponse,
  ApiStaffMember,
  ApiTripTelemetry,
  ApiGeofenceAlert,
  ApiGeofenceZone,
  ApiHistoricalTrip,
} from '@/types/staff-tracking-api';
import type { StaffTrackingData, TripTelemetry, HistoricalTrip } from '@/types/staff-tracking';

export async function fetchStaffList(): Promise<ApiStaffMember[]> {
  const res = await apiClient<ApiResponse<ApiStaffMember[]>>('/staff', {
    params: { limit: 100 },
  });
  return res.data;
}

export async function fetchStaffTelemetry(staffId: string): Promise<ApiTripTelemetry> {
  const res = await apiClient<ApiResponse<ApiTripTelemetry>>(`/staff/${staffId}/telemetry`);
  return res.data;
}

export async function fetchGeofenceAlerts(): Promise<ApiGeofenceAlert[]> {
  const res = await apiClient<ApiResponse<ApiGeofenceAlert[]>>('/staff/geofence-alerts');
  return res.data;
}

export async function fetchGeofenceZones(): Promise<ApiGeofenceZone[]> {
  const res = await apiClient<ApiResponse<ApiGeofenceZone[]>>('/staff/geofence-zones');
  return res.data;
}

export async function fetchTripHistory(staffId: string): Promise<ApiHistoricalTrip[]> {
  const res = await apiClient<ApiResponse<ApiHistoricalTrip[]>>(`/staff/${staffId}/trip-history`);
  return res.data;
}

export async function fetchLiveStaffTrackingFromApi(): Promise<StaffTrackingData> {
  const [staff, alerts, zones] = await Promise.all([
    fetchStaffList(),
    fetchGeofenceAlerts(),
    fetchGeofenceZones(),
  ]);

  const telemetryEntries = await Promise.all(
    staff.map((s) => fetchStaffTelemetry(s.id).catch(() => null))
  );

  const historyEntries = await Promise.all(
    staff.map((s) => fetchTripHistory(s.id).catch(() => []))
  );

  const telemetryMap: Record<string, TripTelemetry> = {};
  const historyMap: Record<string, HistoricalTrip[]> = {};

  staff.forEach((s, idx) => {
    const t = telemetryEntries[idx];
    if (t) {
      telemetryMap[s.id] = {
        staffId: t.staffId,
        staffName: t.staffName,
        distanceCoveredKm: t.distanceCoveredKm,
        durationFormatted: t.durationFormatted,
        lastUpdateAgo: t.lastUpdateAgo,
      };
    }
    historyMap[s.id] = historyEntries[idx] as HistoricalTrip[];
  });

  return { staff, telemetryMap, alerts, zones, historyMap };
}
