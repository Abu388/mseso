// inside frontend/services/trip-management/trips.ts
import { API_URL } from "@/lib/map-config";
import axios from "axios";
import type { Trip, TripCreateInput, TripUpdateInput } from "@/types/trip";

const ENDPOINT = `${API_URL}/api/v1/trips`;

export async function fetchTrips(): Promise<Trip[]> {
  const res = await axios.get<Trip[]>(ENDPOINT);
  return res.data;
}

export async function createTrip(data: TripCreateInput): Promise<Trip> {
  const res = await axios.post<Trip>(ENDPOINT, data);
  return res.data;
}

export async function updateTrip(id: number, data: TripUpdateInput): Promise<Trip> {
  const res = await axios.patch<Trip>(`${ENDPOINT}/${id}`, data);
  return res.data;
}

export async function deleteTrip(id: number): Promise<{ id: number }> {
  const res = await axios.delete<{ id: number }>(`${ENDPOINT}/${id}`);
  return res.data;
}