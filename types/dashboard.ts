export interface StatMetric {
  id: string;
  label: string;
  iconName: string;
  value: string;
  subtitle: string;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
}

export type MapLayerKey =
  | 'incidents'
  | 'staff'
  | 'alerts'
  | 'hospitals'
  | 'police'
  | 'hotels'
  | 'gasStations'
  | 'pharmacies'
  | 'ngos'
  | 'emergency';

export interface MapLayer {
  key: MapLayerKey;
  label: string;
  dotColor: string;
  isChecked: boolean;
}

export interface MapLocationPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  dotColor: string;
  type: MapLayerKey;
}

export interface DashboardPageData {
  metrics: StatMetric[];
  mapData: MapLocationPoint[];
  mapLayersConfig: MapLayer[];
}
