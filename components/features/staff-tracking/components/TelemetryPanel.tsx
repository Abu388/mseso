'use client';

import { Route, Clock, TriangleAlert, History, MapPin, AlertCircle, RefreshCw, User } from 'lucide-react';
import { TripTelemetry, GeofenceAlert, HistoricalTrip } from '@/types/staff-tracking';
import { cn } from '@/lib/utils';

interface TelemetryPanelProps {
  telemetry: TripTelemetry | null;
  alerts: GeofenceAlert[];
  history: HistoricalTrip[];
  selectedStaffName: string;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

const SEVERITY_STYLES: Record<string, { badge: string; icon: string }> = {
  high: { badge: 'bg-red-50 text-red-700 border-red-200', icon: 'text-red-500' },
  medium: { badge: 'bg-amber-50 text-amber-700 border-amber-200', icon: 'text-amber-500' },
  low: { badge: 'bg-slate-50 text-slate-600 border-slate-200', icon: 'text-slate-400' },
};

function TelemetrySkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 pt-3 pb-2 border-b border-gray-100 bg-gray-50/50">
            <div className="h-3.5 w-24 bg-gray-200 rounded-md animate-pulse" />
          </div>
          <div className="p-3 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-50 rounded-xl p-2.5 space-y-1.5">
                <div className="h-2 w-14 bg-gray-200 rounded-md animate-pulse" />
                <div className="h-4 w-10 bg-gray-200 rounded-md animate-pulse" />
              </div>
              <div className="bg-gray-50 rounded-xl p-2.5 space-y-1.5">
                <div className="h-2 w-12 bg-gray-200 rounded-md animate-pulse" />
                <div className="h-4 w-10 bg-gray-200 rounded-md animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function TelemetryError({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div className="bg-white border border-red-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-6 text-center">
        <AlertCircle className="size-5 text-red-400 mx-auto mb-2" />
        <p className="text-xs text-red-500 mb-3">{error.message || 'Unable to load data'}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 transition-colors">
            <RefreshCw className="size-3" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

function NoStaffSelected() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-6 text-center">
        <User className="size-6 text-slate-300 mx-auto mb-2" />
        <p className="text-xs text-slate-400">Select a staff member to view their telemetry</p>
      </div>
    </div>
  );
}

export const TelemetryPanel = ({ telemetry, alerts, history, selectedStaffName, isLoading, error, onRetry }: TelemetryPanelProps) => {
  if (isLoading) return <TelemetrySkeleton />;
  if (error) return <TelemetryError error={error} onRetry={onRetry} />;
  if (!telemetry) return <NoStaffSelected />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Live Telemetry — Compact 2-stat row */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 pt-3 pb-2 border-b border-gray-100 bg-linear-to-r from-emerald-50/60 to-teal-50/30">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-6 rounded-md bg-emerald-100">
              <Route className="size-3 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[11px] font-bold text-slate-800">Live Telemetry</h3>
              <p className="text-[10px] text-slate-400 truncate">{selectedStaffName}</p>
            </div>
          </div>
        </div>
        <div className="p-3 grid grid-cols-2 gap-2">
          <div className="bg-slate-50/80 border border-gray-100 rounded-xl p-2.5">
            <div className="flex items-center gap-1 mb-0.5">
              <Route className="size-2.5 text-blue-500" />
              <span className="text-[9px] font-bold text-slate-400 uppercase">Distance</span>
            </div>
            <p className="text-base font-extrabold text-slate-800">{telemetry.distanceCoveredKm}</p>
            <p className="text-[10px] text-slate-400">km</p>
          </div>
          <div className="bg-slate-50/80 border border-gray-100 rounded-xl p-2.5">
            <div className="flex items-center gap-1 mb-0.5">
              <Clock className="size-2.5 text-violet-500" />
              <span className="text-[9px] font-bold text-slate-400 uppercase">Duration</span>
            </div>
            <p className="text-base font-extrabold text-slate-800">{telemetry.durationFormatted}</p>
            <p className="text-[10px] text-slate-400">elapsed</p>
          </div>
        </div>
      </div>

      {/* Geofence Alerts */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 pt-3 pb-2 border-b border-gray-100 bg-linear-to-r from-red-50/60 to-orange-50/30">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-6 rounded-md bg-red-100">
              <TriangleAlert className="size-3 text-red-600" />
            </div>
            <h3 className="text-[11px] font-bold text-slate-800">Geofence Alerts</h3>
          </div>
        </div>
        <div className="p-2.5 space-y-1.5 max-h-36 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-[10px] text-slate-400">No alerts</p>
            </div>
          ) : (
            alerts.map((alert) => {
              const style = SEVERITY_STYLES[alert.severity];
              return (
                <div key={alert.id} className={cn('flex items-start gap-2 p-2 rounded-lg border', style.badge)}>
                  <AlertCircle className={cn('size-3 mt-0.5 shrink-0', style.icon)} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold leading-tight">{alert.message}</p>
                    <p className="text-[9px] opacity-70 mt-0.5">{alert.timestamp}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Recent History */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 pt-3 pb-2 border-b border-gray-100 bg-linear-to-r from-slate-50/80 to-gray-50/50">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-6 rounded-md bg-slate-100">
              <History className="size-3 text-slate-600" />
            </div>
            <h3 className="text-[11px] font-bold text-slate-800">Trip History</h3>
          </div>
        </div>
        <div className="p-2.5 space-y-1.5 max-h-36 overflow-y-auto">
          {history.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-[10px] text-slate-400">No history</p>
            </div>
          ) : (
            history.map((trip) => (
              <div key={trip.id} className="p-2 rounded-lg border border-gray-100 hover:bg-slate-50/80 transition-colors">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[9px] font-bold text-slate-400">{trip.date}</span>
                  <span className="text-[9px] font-semibold text-slate-500">{trip.distance}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-600">
                  <MapPin className="size-2.5 text-blue-400 shrink-0" />
                  <span className="truncate">{trip.origin}</span>
                  <span className="text-slate-300 shrink-0">→</span>
                  <span className="truncate">{trip.destination}</span>
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <Clock className="size-2.5 text-slate-300" />
                  <span className="text-[9px] text-slate-400">{trip.duration}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
