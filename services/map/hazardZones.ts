import { API_URL } from "@/lib/map-config";
import type { HazardZone, CreateHazardZoneInput, UpdateHazardZoneInput } from "@/types/hazardZone";

const ENDPOINT = `${API_URL}/api/v1/maps/hazard-zones`;

export async function fetchHazardZones(): Promise<HazardZone[]> {
  const res = await fetch(ENDPOINT);
  if (!res.ok) throw new Error("Failed to fetch hazard zones");
  return res.json();
}

export async function createHazardZone(input: CreateHazardZoneInput): Promise<{ id: number }> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("Failed to create hazard zone");
  return res.json();
}

export async function updateHazardZone(id: number, input: UpdateHazardZoneInput): Promise<{ id: number }> {
  const res = await fetch(`${ENDPOINT}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("Failed to update hazard zone");
  return res.json();
}

export async function deleteHazardZone(id: number): Promise<{ id: number }> {
  const res = await fetch(`${ENDPOINT}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete hazard zone");
  return res.json();
}