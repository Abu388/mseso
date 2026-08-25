'use client';

import { useState, useMemo } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import { useDashboardOverviewData } from '@/hooks/queries/useDashboardOverview';
import { useAmenities } from '@/hooks/queries/useAmenityPoints';
import { amenityToPoint } from '@/services/map/overpass';
import { MetricCard } from './components/MetricCard';
import { MapWidget } from './components/MapWidget';
import { MapLayersFilter } from './components/MapLayersFilter';
import { SosAlertWidget } from './components/SosAlertWidget';
import { MapLayerKey } from '@/types/dashboard';

const AMENITY_LAYER_KEYS: MapLayerKey[] = [
  'hospitals',
  'police',
  'hotels',
  'gasStations',
  'pharmacies',
  'ngos',
];

export default function DashboardOverviewFeature() {
  const { data, isLoading, error } = useDashboardOverviewData();
  const [userOverrides, setUserOverrides] = useState<Partial<Record<MapLayerKey, boolean>>>({});

  const activeLayers = useMemo(() => {
    if (!data?.mapLayersConfig) return {} as Record<MapLayerKey, boolean>;
    const base = data.mapLayersConfig.reduce((acc, layer) => {
      acc[layer.key] = layer.isChecked;
      return acc;
    }, {} as Record<MapLayerKey, boolean>);
    return { ...base, ...userOverrides };
  }, [data, userOverrides]);

  const anyAmenityOn = AMENITY_LAYER_KEYS.some((key) => activeLayers[key]);

  // Fetch the amenities file once, on the first enabling of any amenity layer,
  // then filter client-side — avoids one network call per layer.
  const { data: amenityItems = [] } = useAmenities(anyAmenityOn);

  // Map all items up-front; the map widget filters by which layers are active.
  const locationPoints = useMemo(
    () => [...(data?.mapData ?? []), ...amenityItems.map(amenityToPoint)],
    [data?.mapData, amenityItems]
  );

  const handleLayerToggle = (key: MapLayerKey) => {
    setUserOverrides((prev) => ({ ...prev, [key]: !(prev[key] ?? activeLayers[key]) }));
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-400 gap-4">
        <div className="relative">
          <Loader2 className="animate-spin size-8 text-blue-600" />
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-400/20 size-8" />
        </div>
        <p className="text-sm font-medium">Loading Dashboard Overview...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-red-500 gap-4 bg-red-50/50 rounded-3xl p-8 border border-red-100">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100">
          <AlertTriangle className="size-7" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-base text-red-700">Connection Error</p>
          <p className="text-sm text-red-400 mt-1">Failed to connect to dashboard services.</p>
        </div>
      </div>
    );
  }

  // mapData is no longer destructured here since we use locationPoints
  const { metrics, mapLayersConfig } = data;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in-up">
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-5 stagger-children">
        {metrics.map((metric) => (
          <MetricCard data={metric} key={metric.id}/>
        ))}
      </div>

      <SosAlertWidget />

      <div className="relative">
        <MapWidget activeLayers={activeLayers} locationPoints={locationPoints}/>
        <MapLayersFilter activeLayers={activeLayers} layersConfig={mapLayersConfig} onLayerToggle={handleLayerToggle}/>
      </div>
    </div>
  );
}