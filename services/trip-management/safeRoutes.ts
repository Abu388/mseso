// frontend/services/trip-management/safeRoutes.ts

import { API_URL } from "@/lib/map-config";
import axios from "axios"; 
import type {
  AssignRouteInput,
  SafeRouteSegment,
  UpdateRouteInput,
} from "@/components/features/trip-management/safe-route/types";

// Safe-route API lives on the same FastAPI backend as hazard zones
// (API_URL from map-config), NOT on the .NET trip-management API.
const ENDPOINT = `${API_URL}/api/v1/maps/routes`;

export async function fetchSafeRoutes(): Promise<SafeRouteSegment[]> {
  const res = await axios.get<SafeRouteSegment[]>(ENDPOINT);
  return res.data;
}

export async function assignRoute(input: AssignRouteInput): Promise<{ batch_id: string }> {
  const res = await axios.post<{ batch_id: string }>(`${API_URL}/api/v1/maps/assign-route`, input);
  return res.data;
}

export async function updateRoute(batch_id: string, input: UpdateRouteInput): Promise<{ batch_id: string }> {
  const res = await axios.patch<{ batch_id: string }>(`${ENDPOINT}/${batch_id}`, input);
  return res.data;
}

export async function deleteRoute(batch_id: string): Promise<{ batch_id: string }> {
  const res = await axios.delete<{ batch_id: string }>(`${ENDPOINT}/${batch_id}`);
  return res.data;
}