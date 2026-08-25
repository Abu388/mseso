import type { AssignableUser } from '@/types/trip';

export const TRIP_ASSIGNED_USERS_KEY = 'trip_assigned_users';

interface TripAssignedUsersStorage {
  tripId: string;
  users: AssignableUser[];
}

// Persists the users picked on the trip-creation step so the safe-route step
// can reuse them instead of asking the admin to assign users a second time.
export function saveTripAssignedUsers(tripId: string, users: AssignableUser[]) {
  localStorage.setItem(TRIP_ASSIGNED_USERS_KEY, JSON.stringify({ tripId, users }));
}

export function getTripAssignedUsers(): AssignableUser[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(TRIP_ASSIGNED_USERS_KEY);
    if (!raw) return [];
    const parsed: TripAssignedUsersStorage = JSON.parse(raw);
    return Array.isArray(parsed.users) ? parsed.users : [];
  } catch {
    return [];
  }
}

// The safe-route API expects numeric worker ids, but trip users come in with
// string ids ("u1", ...). Numeric ids pass through unchanged; string ids map
// positionally (1-based) so the mapping stays stable for a given stored list.
export function workerIdFor(userId: string, index: number): number {
  const parsed = Number(userId);
  return Number.isFinite(parsed) ? parsed : index + 1;
}