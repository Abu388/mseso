'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trip } from '@/types/trip';
// NEW: Import the safe routes hook to fetch the data
import { useSafeRoutes } from '@/hooks/queries/useSafeRoutes';

const RISK_COLORS: Record<string, string> = {
  LOW: 'text-blue-600 bg-blue-50',
  MEDIUM: 'text-amber-600 bg-amber-50',
  HIGH: 'text-red-600 bg-red-50',
  CRITICAL: 'text-red-700 bg-red-100'
};

const LeafletMap = dynamic(
  () => import('./LeafletMapInner'),
  { ssr: false, loading: () => (
    <div className="w-full h-[380px] bg-slate-100 rounded-xl flex items-center justify-center">
      <div className="flex flex-col items-center gap-2 text-slate-400">
        <div className="size-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-[11px] font-medium">Loading map...</p>
      </div>
    </div>
  )}
);

interface TripMapPreviewProps {
  selectedTrip: Trip | null;
}

export const TripMapPreview = ({ selectedTrip }: TripMapPreviewProps) => {
  // NEW: Fetch all safe routes from the backend
  const { data: allSafeRoutes = [] } = useSafeRoutes();

  const originCoords = useMemo<[number, number] | null>(() => {
    if (selectedTrip?.geometry?.coordinates && Array.isArray(selectedTrip.geometry.coordinates) && selectedTrip.geometry.coordinates.length) {
      const coords = selectedTrip.geometry.coordinates as [number, number][];
      return [coords[0][1], coords[0][0]];
    }
    return null;
  }, [selectedTrip?.geometry?.coordinates]);

  const destCoords = useMemo<[number, number] | null>(() => {
    if (selectedTrip?.geometry?.coordinates && Array.isArray(selectedTrip.geometry.coordinates) && selectedTrip.geometry.coordinates.length) {
      const coords = selectedTrip.geometry.coordinates as [number, number][];
      return [coords[coords.length - 1][1], coords[coords.length - 1][0]];
    }
    return null;
  }, [selectedTrip?.geometry?.coordinates]);

  // NEW: Filter down to just the safe routes assigned to this specific trip
  const currentTripSafeRoutes = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return selectedTrip ? allSafeRoutes.filter((route: any) => route.trip_id === selectedTrip.id) : [];
  }, [selectedTrip, allSafeRoutes]);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden h-fit">
      <div className="px-5 pt-5 pb-3 border-b border-gray-100 bg-linear-to-r from-gray-50/80 to-slate-50/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Route Preview</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {selectedTrip ? `${selectedTrip.start_label} → ${selectedTrip.end_label}` : 'Select a trip to view route'}
            </p>
          </div>
          {selectedTrip && (
            <div className="flex items-center gap-1.5">
              <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', RISK_COLORS[selectedTrip.risk_level])}>
                {selectedTrip.risk_level}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="relative">
        <LeafletMap
          key={selectedTrip?.id ?? 'empty'}
          origin={originCoords}
          destination={destCoords}
          originLabel={selectedTrip?.start_label}
          destinationLabel={selectedTrip?.end_label}
          riskLevel={selectedTrip?.risk_level}
          geometry={selectedTrip?.geometry}
          
          // NEW: Pass the filtered safe routes directly into the map!
          safeRoutes={currentTripSafeRoutes}
          
          dates={selectedTrip ? `${selectedTrip.start_date} — ${selectedTrip.end_date}` : undefined}
          staffCount={selectedTrip?.worker_ids?.length}
          workerIds={selectedTrip?.worker_ids}
          tripId={selectedTrip?.id}
        />

        {!selectedTrip && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10 pointer-events-none">
            <div className="text-center p-6">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
                <MapPin className="h-6 w-6 text-blue-400" />
              </div>
              <p className="text-sm font-semibold text-slate-600">No trip selected</p>
              <p className="text-xs text-slate-400 mt-1">Click a row in the table to preview its route</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};