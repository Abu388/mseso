import type L from "leaflet";

export interface GeoJSONPolygon {
  type: "Polygon";
  coordinates: [number, number][][];
}

// Leaflet's drawn rectangle -> GeoJSON our API expects.
// GeoJSON uses [lon, lat] order (opposite of Leaflet's {lat, lng}) and
// requires a closed ring — first and last coordinate must match.
export function leafletLayerToGeoJSONPolygon(layer: L.Polygon): GeoJSONPolygon {
  const latlngs = layer.getLatLngs()[0] as L.LatLng[];
  const coordinates: [number, number][] = latlngs.map((p) => [p.lng, p.lat]);
  coordinates.push(coordinates[0]);
  return { type: "Polygon", coordinates: [coordinates] };
}

// GeoJSON -> Leaflet-friendly [lat, lng][] for rendering with L.polygon().
export function geoJSONPolygonToLatLngs(geometry: GeoJSONPolygon): [number, number][] {
  return geometry.coordinates[0].map(([lon, lat]) => [lat, lon]);
}