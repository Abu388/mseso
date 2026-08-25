import { AMENITIES_URL } from '@/lib/map-config';
import { MapLocationPoint, MapLayerKey } from '@/types/dashboard';

export type AmenityType = 'hospital' | 'police' | 'hotel' | 'gas_station' | 'pharmacy' | 'ngo';

const AMENITY_TO_LAYER_KEY: Record<AmenityType, MapLayerKey> = {
  hospital: 'hospitals',
  police: 'police',
  hotel: 'hotels',
  gas_station: 'gasStations',
  pharmacy: 'pharmacies',
  ngo: 'ngos',
};

const AMENITY_LABEL: Record<AmenityType, string> = {
  hospital: 'Hospital',
  police: 'Police Station',
  hotel: 'Hotel',
  gas_station: 'Gas Station',
  pharmacy: 'Pharmacy',
  ngo: 'NGO',
};

const AMENITY_DOT_COLOR: Record<AmenityType, string> = {
  hospital: 'bg-green-500',
  police: 'bg-purple-600',
  hotel: 'bg-pink-500',
  gas_station: 'bg-cyan-500',
  pharmacy: 'bg-teal-500',
  ngo: 'bg-indigo-500',
};

export interface AmenityItem {
  id: string;
  type: AmenityType;
  name: string;
  lat: number;
  lon: number;
}

export async function fetchAllAmenities(): Promise<AmenityItem[]> {
  const res = await fetch(AMENITIES_URL);

  if (!res.ok) throw new Error(`Amenities fetch failed: ${res.status}`);
  return res.json();
}

export function amenityToPoint(item: AmenityItem): MapLocationPoint {
  return {
    id: `${item.type}-${item.id.replace('node/', '')}`,
    lat: item.lat,
    lng: item.lon,
    type: AMENITY_TO_LAYER_KEY[item.type],
    label: item.name || AMENITY_LABEL[item.type],
    dotColor: AMENITY_DOT_COLOR[item.type],
  };
}
