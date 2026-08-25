import { GEOCODE_URL } from "@/lib/map-config";
import type { GeocodeResult } from "@/types/map";

// countrycodes=et keeps results scoped to Ethiopia
export async function searchPlace(query: string): Promise<GeocodeResult[]> {
  const url = `${GEOCODE_URL}/search?q=${encodeURIComponent(query)}&format=json&limit=6&countrycodes=et`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Geocoding request failed");
  const data = await res.json();

  return data.map((item: Record<string, string>) => ({
    placeId: Number(item.place_id),
    displayName: item.display_name,
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
  }));
}

export async function reverseGeocode(lat: number, lon: number) {
  const url = `${GEOCODE_URL}/reverse?lat=${lat}&lon=${lon}&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Reverse geocoding request failed");
  return res.json();
}