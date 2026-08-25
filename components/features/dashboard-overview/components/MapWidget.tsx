'use client';

import dynamic from 'next/dynamic';
import { MapLocationPoint, MapLayerKey } from '@/types/dashboard';

const MapWidgetInner = dynamic(
  () => import('./MapWidgetInner').then((mod) => mod.MapWidget),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[350px] sm:h-[450px] lg:h-[620px] rounded-2xl sm:rounded-3xl bg-gray-50 border border-gray-200 animate-pulse flex items-center justify-center">
        <span className="text-sm text-gray-400">Loading map...</span>
      </div>
    ),
  }
);

interface MapWidgetProps {
  locationPoints: MapLocationPoint[];
  activeLayers: Record<MapLayerKey, boolean>;
}

export const MapWidget = ({ locationPoints, activeLayers }: MapWidgetProps) => {
  return <MapWidgetInner locationPoints={locationPoints} activeLayers={activeLayers} />;
};
