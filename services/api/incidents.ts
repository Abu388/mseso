import { apiClient, ApiError } from '@/lib/api';
import type { Incident, IncidentStatus, IncidentSeverity, IncidentType } from '@/types/incident';
import { fetchMockIncidents } from '@/services/mock/incident.mock';

function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true';
}

// In-memory fallback state initialized from mock baseline for seamless offline / test support
let localIncidentsStore: Incident[] | null = null;

async function getOrInitLocalStore(): Promise<Incident[]> {
  if (!localIncidentsStore) {
    localIncidentsStore = await fetchMockIncidents();
  }
  return localIncidentsStore;
}

export function resetLocalIncidentsStore(): void {
  localIncidentsStore = null;
}

export interface FetchIncidentsParams {
  search?: string;
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  type?: IncidentType;
}

export interface CreateIncidentPayload {
  date: string;
  time: string;
  location: string;
  severity: IncidentSeverity;
  type: IncidentType;
  description: string;
  attachments?: FileList | null;
  status?: IncidentStatus;
}

export interface UpdateIncidentPayload extends CreateIncidentPayload {
  id: string;
  status: IncidentStatus;
  assignedTo: string | null;
  lastUpdate: string;
}

// Backend stores severity as Low | Medium | High | Critical; the UI uses Low | Minor | Major | Critical.
const SEVERITY_TO_API: Record<IncidentSeverity, string> = {
  Critical: 'Critical',
  Major: 'High',
  Minor: 'Medium',
  Low: 'Low',
};

const SEVERITY_FROM_API: Record<string, IncidentSeverity> = {
  Critical: 'Critical',
  High: 'Major',
  Medium: 'Minor',
  Major: 'Major',
  Minor: 'Minor',
  Low: 'Low',
};

type ApiIncident = Partial<Incident> & {
  category?: string;
  type?: string;
  title?: string;
};

function normalizeIncident(raw: ApiIncident): Incident {
  const type = (raw.type || raw.category || 'Other') as IncidentType;
  return {
    ...(raw as Incident),
    id: raw.id ?? '',
    date: raw.date || '',
    time: raw.time ? String(raw.time).slice(0, 5) : '',
    type,
    severity: SEVERITY_FROM_API[String(raw.severity)] || (raw.severity as IncidentSeverity) || 'Low',
    location: raw.location || '',
    description: raw.description || raw.title || '',
    status: (raw.status || 'Open') as IncidentStatus,
    assignedTo: raw.assignedTo ?? null,
    attachments: (raw.attachments ?? null) as Incident['attachments'],
    lastUpdate: raw.lastUpdate || formatDisplayTimestamp(raw.date, raw.time),
  };
}

// Helper to format date string to display format like "Oct 30, 4:15 PM"
function formatDisplayTimestamp(dateStr?: string, timeStr?: string): string {
  if (!dateStr) return 'Just now';
  const d = new Date(`${dateStr}T${timeStr || '00:00'}`);
  if (isNaN(d.getTime())) {
    return 'Just now';
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[d.getMonth()];
  const day = d.getDate();
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${month} ${day}, ${hours}:${minutes} ${ampm}`;
}

// ----------------------------------------------------------------------
// Fetch Incidents API
// ----------------------------------------------------------------------
export async function fetchIncidentsApi(params?: FetchIncidentsParams): Promise<Incident[]> {
  if (isMockMode()) {
    const list = await getOrInitLocalStore();
    return filterIncidents(list, params);
  }

  try {
    const res = await apiClient<{ data?: ApiIncident[] } | ApiIncident[]>('/incidents', {
      params: params
        ? {
            search: params.search,
            status: params.status,
            type: params.type,
            severity: params.severity ? SEVERITY_TO_API[params.severity] : undefined,
          }
        : undefined,
    });

    const payload = Array.isArray(res) ? res : res.data;
    if (Array.isArray(payload)) {
      return filterIncidents(payload.map(normalizeIncident), params);
    }

    throw new ApiError('Unexpected response shape from GET /incidents', 0, res);
  } catch (error) {
    console.error('[Incidents API] Error fetching incidents:', error);
    throw error instanceof ApiError ? error : new ApiError('Failed to fetch incidents', 0, error);
  }
}

function filterIncidents(incidents: Incident[], params?: FetchIncidentsParams): Incident[] {
  if (!params) return [...incidents];
  let filtered = [...incidents];

  if (params.status) {
    filtered = filtered.filter((inc) => inc.status === params.status);
  }
  if (params.severity) {
    filtered = filtered.filter((inc) => inc.severity === params.severity);
  }
  if (params.type) {
    filtered = filtered.filter((inc) => inc.type === params.type);
  }
  if (params.search && params.search.trim().length > 0) {
    const query = params.search.toLowerCase().trim();
    filtered = filtered.filter(
      (inc) =>
        inc.id.toLowerCase().includes(query) ||
        inc.description.toLowerCase().includes(query) ||
        inc.location.toLowerCase().includes(query) ||
        (inc.assignedTo && inc.assignedTo.toLowerCase().includes(query))
    );
  }
  return filtered;
}

function buildIncidentFormData(payload: CreateIncidentPayload): FormData {
  const form = new FormData();
  form.append('date', payload.date);
  form.append('time', payload.time);
  form.append('location', payload.location);
  form.append('severity', SEVERITY_TO_API[payload.severity]);
  form.append('category', payload.type);
  form.append('description', payload.description);
  if (payload.attachments) {
    Array.from(payload.attachments).forEach((file) => {
      form.append('attachments', file);
    });
  }
  return form;
}

function buildIncidentJsonBody(payload: CreateIncidentPayload) {
  return {
    date: payload.date,
    time: payload.time,
    location: payload.location,
    severity: SEVERITY_TO_API[payload.severity],
    category: payload.type,
    description: payload.description,
  };
}

// ----------------------------------------------------------------------
// Create Incident API
// ----------------------------------------------------------------------
export async function createIncidentApi(payload: CreateIncidentPayload): Promise<Incident> {
  const normalizedPayload = {
    ...payload,
    status: 'Open' as IncidentStatus,
  };

  if (isMockMode()) {
    return createLocalIncident(normalizedPayload);
  }

  try {
    const hasFiles = !!payload.attachments && payload.attachments.length > 0;
    const res = await apiClient<{ data?: ApiIncident } | ApiIncident[]>('/incidents', {
      method: 'POST',
      body: hasFiles ? buildIncidentFormData(payload) : buildIncidentJsonBody(payload),
    });

    const createdRaw = Array.isArray(res) ? (res[0] as ApiIncident) : (res.data ?? (res as unknown as ApiIncident));
    const created = normalizeIncident(createdRaw ?? {});
    if (!created.id) {
      throw new ApiError('Create incident returned no id', 0, res);
    }

    if (localIncidentsStore) {
      localIncidentsStore.unshift(created);
    }
    return created;
  } catch (error) {
    console.error('[Incidents API] Error creating incident:', error);
    throw error instanceof ApiError ? error : new ApiError('Failed to create incident', 0, error);
  }
}

async function createLocalIncident(payload: CreateIncidentPayload): Promise<Incident> {
  const store = await getOrInitLocalStore();
  const nextNumber = store.length + 1;
  const newId = `INC-${nextNumber.toString().padStart(3, '0')}`;

  const newIncident: Incident = {
    id: newId,
    date: payload.date,
    time: payload.time,
    type: payload.type,
    severity: payload.severity,
    location: payload.location,
    description: payload.description,
    status: 'Open',
    assignedTo: null,
    attachments: payload.attachments || null,
    lastUpdate: formatDisplayTimestamp(payload.date, payload.time),
  };

  store.unshift(newIncident);
  return newIncident;
}

// ----------------------------------------------------------------------
// Update Incident API
// ----------------------------------------------------------------------
export async function updateIncidentApi(payload: UpdateIncidentPayload): Promise<Incident> {
  const updatedPayload = {
    ...payload,
    lastUpdate: payload.lastUpdate || formatDisplayTimestamp(),
  };

  if (isMockMode()) {
    return updateLocalIncident(updatedPayload);
  }

  try {
    const body: Record<string, unknown> = {
      status: updatedPayload.status,
      severity: SEVERITY_TO_API[updatedPayload.severity],
      category: updatedPayload.type,
      description: updatedPayload.description,
      location: updatedPayload.location,
      date: updatedPayload.date,
      time: updatedPayload.time,
    };

    const res = await apiClient<{ data?: ApiIncident } | ApiIncident[]>(`/incidents/${payload.id}`, {
      method: 'PATCH',
      body,
    });

    const updatedRaw = Array.isArray(res) ? (res[0] as ApiIncident) : (res.data ?? (res as unknown as ApiIncident));
    const updated = normalizeIncident(updatedRaw ?? {});
    if (!updated.id) {
      throw new ApiError('Update incident returned no id', 0, res);
    }

    if (localIncidentsStore) {
      const index = localIncidentsStore.findIndex((inc) => inc.id === updated.id);
      if (index !== -1) {
        localIncidentsStore[index] = updated;
      }
    }
    return updated;
  } catch (error) {
    console.error('[Incidents API] Error updating incident:', error);
    throw error instanceof ApiError ? error : new ApiError('Failed to update incident', 0, error);
  }
}

async function updateLocalIncident(payload: UpdateIncidentPayload): Promise<Incident> {
  const store = await getOrInitLocalStore();
  const index = store.findIndex((inc) => inc.id === payload.id);

  if (index === -1) {
    throw new Error(`Incident with ID ${payload.id} not found`);
  }

  const updated: Incident = {
    ...store[index],
    ...payload,
    lastUpdate: payload.lastUpdate || formatDisplayTimestamp(),
  };

  store[index] = updated;
  return updated;
}

// ----------------------------------------------------------------------
// Delete Incident API
// ----------------------------------------------------------------------
export async function deleteIncidentApi(id: string): Promise<{ success: boolean }> {
  if (isMockMode()) {
    return deleteLocalIncident(id);
  }

  try {
    await apiClient(`/incidents/${id}`, {
      method: 'DELETE',
    });

    if (localIncidentsStore) {
      localIncidentsStore = localIncidentsStore.filter((inc) => inc.id !== id);
    }
    return { success: true };
  } catch (error) {
    console.error('[Incidents API] Error deleting incident:', error);
    throw error instanceof ApiError ? error : new ApiError('Failed to delete incident', 0, error);
  }
}

async function deleteLocalIncident(id: string): Promise<{ success: boolean }> {
  const store = await getOrInitLocalStore();
  const exists = store.some((inc) => inc.id === id);
  if (!exists) {
    throw new Error(`Incident with ID ${id} not found`);
  }
  localIncidentsStore = store.filter((inc) => inc.id !== id);
  return { success: true };
}
