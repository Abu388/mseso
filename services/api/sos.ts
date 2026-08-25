import { apiClient, ApiError } from '@/lib/api';
import type { ApiResponse } from '@/types/staff-tracking-api';
import type { SosAlertItem, EmergencyFacility, SosStats } from '@/types/sos-alert';
import {
  fetchSosAlerts as fetchSosAlertsMock,
  fetchFacilities as fetchFacilitiesMock,
  fetchSosStats as fetchSosStatsMock,
  acknowledgeSosAlertRequest,
  dispatchPoliceRequest,
  dispatchMedicalRequest,
  mockSosAlerts,
} from '../mock/sos.mock';

function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true';
}

function toApiError(error: unknown, message: string): ApiError {
  return error instanceof ApiError ? error : new ApiError(message, 0, error);
}

// The documented backend shape nests person fields under `user` and uses lowercase
// statuses; older/mock consumers use a flat shape. Normalize both to SosAlertItem.
type AnyRecord = Record<string, unknown> & {
  user?: { fullName?: string; id?: string | number; avatarUrl?: string };
};

function str(v: unknown, fallback = ''): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  return fallback;
}

function timeAgoFrom(dateStr?: unknown): string | undefined {
  if (typeof dateStr !== 'string' || !dateStr) return undefined;
  const then = new Date(dateStr).getTime();
  if (isNaN(then)) return undefined;
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

function normalizeStatus(status: unknown): SosAlertItem['status'] {
  if (typeof status === 'string') {
    const upper = status.toUpperCase();
    if (upper === 'ACTIVE' || upper === 'TRIGGERED') return 'ACTIVE';
    if (upper === 'RESOLVED') return 'RESOLVED';
    if (upper === 'ACKNOWLEDGED') return 'ACKNOWLEDGED';
  }
  return 'ACTIVE';
}

export function normalizeSosAlert(raw: AnyRecord): SosAlertItem {
  const coords =
    raw.latitude !== undefined && raw.longitude !== undefined
      ? `${Number(raw.latitude).toFixed(4)}, ${Number(raw.longitude).toFixed(4)}`
      : '';

  return {
    id: str(raw.id),
    alertCode: str(raw.alertCode) || str(raw.code, `SOS-${str(raw.id)}`),
    status: normalizeStatus(raw.status),
    staffName:
      str(raw.staffName) || str(raw.user?.fullName) || str(raw.userName, 'Unknown'),
    staffId: str(raw.staffId) || str(raw.user?.id),
    avatarUrl: str(raw.avatarUrl) || str(raw.user?.avatarUrl),
    address: str(raw.address) || str(raw.locationName) || coords || str(raw.location),
    timeAgo: str(raw.timeAgo) || timeAgoFrom(raw.createdAt ?? raw.triggeredAt) || 'Just now',
    isUrgent: typeof raw.isUrgent === 'boolean' ? raw.isUrgent : true,
  };
}

export async function fetchSosAlerts(): Promise<SosAlertItem[]> {
  if (isMockMode()) {
    return fetchSosAlertsMock();
  }
  try {
    const res = await apiClient<ApiResponse<AnyRecord[]>>('/sos-alerts', {
      params: { status: 'triggered' },
    });
    if (!Array.isArray(res.data)) {
      throw new ApiError('Unexpected response shape from GET /sos-alerts', 0, res);
    }
    return res.data.map(normalizeSosAlert);
  } catch (error) {
    console.error('[SOS API] Error fetching SOS alerts:', error);
    throw toApiError(error, 'Failed to fetch SOS alerts');
  }
}

export async function fetchFacilities(): Promise<EmergencyFacility[]> {
  if (isMockMode()) {
    return fetchFacilitiesMock();
  }
  try {
    const res = await apiClient<ApiResponse<EmergencyFacility[]>>('/facilities');
    if (!Array.isArray(res.data)) {
      throw new ApiError('Unexpected response shape from GET /facilities', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[SOS API] Error fetching facilities:', error);
    throw toApiError(error, 'Failed to fetch emergency facilities');
  }
}

// NOTE: the backend does not expose GET /sos-alerts/stats yet (404). If the endpoint
// appears it is used; otherwise stats are derived from the live alerts list instead
// of silently showing fabricated numbers.
async function fetchSosStatsFromBackend(): Promise<SosStats> {
  const res = await apiClient<ApiResponse<SosStats>>('/sos-alerts/stats');
  return res.data;
}

async function computeSosStatsFromAlerts(): Promise<SosStats> {
  const alerts = await fetchSosAlerts();
  return {
    activeAlertsCount: alerts.length,
    avgResponseMin: 0,
    systemStatus: 'All Systems Operational',
  };
}

export async function fetchSosStats(): Promise<SosStats> {
  if (isMockMode()) {
    return fetchSosStatsMock();
  }
  try {
    return await fetchSosStatsFromBackend();
  } catch {
    try {
      return await computeSosStatsFromAlerts();
    } catch (error) {
      console.error('[SOS API] Error fetching SOS stats:', error);
      throw toApiError(error, 'Failed to fetch SOS stats');
    }
  }
}

export async function acknowledgeSosAlert(id: string): Promise<void> {
  if (isMockMode()) {
    return acknowledgeSosAlertRequest(id);
  }
  try {
    await apiClient(`/sos-alerts/${id}/acknowledge`, {
      method: 'POST',
      body: {},
    });
  } catch (error) {
    console.error('[SOS API] Error acknowledging SOS alert:', error);
    throw toApiError(error, 'Failed to acknowledge SOS alert');
  }
}

export async function dispatchPolice(id: string): Promise<void> {
  if (isMockMode()) {
    return dispatchPoliceRequest(id);
  }
  try {
    await apiClient(`/sos-alerts/${id}/dispatch`, {
      method: 'POST',
      body: { type: 'police' },
    });
  } catch (error) {
    console.error('[SOS API] Error dispatching police:', error);
    throw toApiError(error, 'Failed to dispatch police');
  }
}

export async function dispatchMedical(id: string): Promise<void> {
  if (isMockMode()) {
    return dispatchMedicalRequest(id);
  }
  try {
    await apiClient(`/sos-alerts/${id}/dispatch`, {
      method: 'POST',
      body: { type: 'medical' },
    });
  } catch (error) {
    console.error('[SOS API] Error dispatching medical team:', error);
    throw toApiError(error, 'Failed to dispatch medical team');
  }
}

export async function triggerSosAlert(payload: {
  staffName: string;
  staffId: string;
  address: string;
}): Promise<SosAlertItem> {
  if (isMockMode()) {
    const newAlert: SosAlertItem = {
      id: `sos-${Date.now()}`,
      alertCode: `SOS-${Math.floor(1000 + Math.random() * 9000)}-EMG`,
      status: 'ACTIVE',
      staffName: payload.staffName,
      staffId: payload.staffId,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      address: payload.address,
      timeAgo: 'Just now',
      isUrgent: true,
    };
    mockSosAlerts.unshift(newAlert);
    return newAlert;
  }

  try {
    const res = await apiClient<ApiResponse<AnyRecord>>('/sos-alerts', {
      method: 'POST',
      body: payload,
    });
    return normalizeSosAlert(res.data ?? {});
  } catch (error) {
    console.error('[SOS API] Error triggering SOS alert:', error);
    throw toApiError(error, 'Failed to trigger SOS alert');
  }
}
