// Deployment (arclabs server) — one HTTPS domain, routed by path in Caddy.
// Override any of these via env vars if the domain changes again later.

const BASE_URL =
  process.env.NEXT_PUBLIC_MAP_BASE_URL ?? "https://186.241.23.111.nip.io";

export const TILE_URL =
  process.env.NEXT_PUBLIC_TILE_URL ?? `${BASE_URL}/tile/{z}/{x}/{y}.png`;
 
export const GEOCODE_URL =
  process.env.NEXT_PUBLIC_GEOCODE_URL ?? BASE_URL;

export const ROUTE_URL =
  process.env.NEXT_PUBLIC_ROUTE_URL ?? BASE_URL;

export const AMENITIES_URL =
  process.env.NEXT_PUBLIC_AMENITIES_URL ?? `${BASE_URL}/data/amenities.json`;

// FastAPI backend — hazard zones, trips, safe-routes, device registration.
// Same domain as the map services today, but kept as its own constant since
// that's coincidental, not guaranteed.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? BASE_URL;

export const WORKER_LOCATIONS_URL =
  process.env.NEXT_PUBLIC_WORKER_LOCATIONS_URL ?? `${API_URL}/api/v1/maps/workers/locations`;

export const WS_LOCATIONS_URL =
  process.env.NEXT_PUBLIC_WS_LOCATIONS_URL ??
  `${API_URL.replace(/^http/, "ws")}/ws/admin/locations`;



// ── Local development — uncomment this block and comment out the block
// above when running the stack on your own laptop instead of the server.
// Each service on its own localhost port, no Caddy.

// export const TILE_URL =
//   process.env.NEXT_PUBLIC_TILE_URL ?? "http://localhost:8080/tile/{z}/{x}/{y}.png";

// export const GEOCODE_URL =
//   process.env.NEXT_PUBLIC_GEOCODE_URL ?? "http://localhost:8081";

// export const ROUTE_URL =
//   process.env.NEXT_PUBLIC_ROUTE_URL ?? "http://localhost:5000";

// // Served by Next.js itself in local dev — copy static-data/data/amenities.json
// // into frontend/public/data/amenities.json and this relative path just works.
// export const AMENITIES_URL =
//   process.env.NEXT_PUBLIC_AMENITIES_URL ?? "/data/amenities.json";

// export const API_URL =
//   process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";