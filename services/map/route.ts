import { ROUTE_URL } from "@/lib/map-config";
import type { LatLng, RouteResult } from "@/types/map";

// OSRM takes lon,lat — the opposite order of everything else here
export async function getRoute(from: LatLng, to: LatLng): Promise<RouteResult> {
  const url = `${ROUTE_URL}/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Routing request failed");
  const data = await res.json();

  if (data.code !== "Ok") throw new Error("No drivable route found");

  const route = data.routes[0];
  return {
    coordinates: route.geometry.coordinates.map(([lon, lat]: [number, number]) => [lat, lon]),
    distanceMeters: route.distance,
    durationSeconds: route.duration,
  };
}