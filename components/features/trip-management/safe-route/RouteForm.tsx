'use client';

import { useEffect, useState } from 'react';
import { Clock, Loader2, MapPin, Navigation, Plus, Users, Search, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getRoute } from '@/services/map/route';
import SearchBox from '@/components/Map/controls/SearchBox';
import { STATUS_META, STATUS_OPTIONS } from './constants';
import { RouteFormData, RouteStatus } from './types';
import type { AssignableUser } from '@/types/trip';
import type { GeocodeResult } from '@/types/map';
import { getTripAssignedUsers, workerIdFor } from './storage';
import { SafeRouteLocationPickerMap } from './SafeRouteLocationPickerMap';

interface RouteFormProps {
  value: RouteFormData;
  hasRoutes: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  onChange: <K extends keyof RouteFormData>(field: K, value: RouteFormData[K]) => void;
  onSave: () => void;
  onCancel: () => void;
  onSkip: () => void;
}

const labelClass = 'flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs';
const readOnlyBoxClass =
  'h-[42px] w-full bg-gray-50/80 border border-gray-200 rounded-xl px-3 text-sm text-slate-700 flex items-center';

export const RouteForm = ({
  value,
  hasRoutes,
  isSubmitting,
  submitError,
  onChange,
  onSave,
  onCancel,
  onSkip,
}: RouteFormProps) => {
  // Users are assigned once on the trip-creation step and carried over here
  // via localStorage — this read-only list is what every saved route is linked to.
  const [assignedUsers] = useState<AssignableUser[]>(() => getTripAssignedUsers());

  // Mode toggles for Start and End location picking (Search vs Pin-drop)
  const [startMode, setStartMode] = useState<'search' | 'pin'>('search');
  const [endMode, setEndMode] = useState<'search' | 'pin'>('search');

  // Currently active pinning target on the map
  const [activePinning, setActivePinning] = useState<'start' | 'end' | null>(null);

  // Once both start and end are picked, ask OSRM for the route and surface
  // the computed distance/duration/geometry via onChange. Cleared when a
  // selection goes away or the form is reset.
  const start = value.start;
  const end = value.end;
  useEffect(() => {
    if (!start || !end) {
      onChange('plannedRoute', null);
      onChange('routeError', null);
      onChange('planning', false);
      return;
    }

    let cancelled = false;
    onChange('planning', true);
    onChange('routeError', null);

    getRoute({ lat: start.lat, lon: start.lon }, { lat: end.lat, lon: end.lon })
      .then((result) => {
        if (cancelled) return;
        onChange('plannedRoute', {
          coordinates: result.coordinates,
          distanceKm: Math.round((result.distanceMeters / 1000) * 10) / 10,
          durationMin: Math.round(result.durationSeconds / 60),
        });
      })
      .catch((error: Error) => {
        if (cancelled) return;
        onChange('plannedRoute', null);
        onChange('routeError', `Could not plan a route: ${error.message}`);
      })
      .finally(() => {
        if (!cancelled) onChange('planning', false);
      });

    return () => {
      cancelled = true;
    };
  }, [start, end, onChange]);

  // Handle dropping or dragging a pin on the interactive safe route map
  const handlePinPoint = (type: 'start' | 'end', coords: { lat: number; lon: number }) => {
    const formattedCoords = `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`;
    const geocodeResult: GeocodeResult = {
      placeId: Date.now(),
      displayName: formattedCoords,
      lat: coords.lat,
      lon: coords.lon,
    };

    if (type === 'start') {
      onChange('start', geocodeResult);
      if (endMode === 'pin' && !value.end) {
        setActivePinning('end');
      } else {
        setActivePinning(null);
      }
    } else {
      onChange('end', geocodeResult);
      if (startMode === 'pin' && !value.start) {
        setActivePinning('start');
      } else {
        setActivePinning(null);
      }
    }
  };

  const canSave =
    !!start &&
    !!end &&
    !!value.plannedRoute &&
    !value.routeError &&
    value.worker_ids.length > 0 &&
    !value.planning &&
    !isSubmitting;

  const saveHint = !start || !end
    ? 'Select a start and end location first.'
    : !value.plannedRoute
      ? value.routeError ?? (value.planning ? 'Planning route…' : 'Picking both locations will plan the route.')
      : value.worker_ids.length === 0
        ? 'No users assigned to this trip.'
        : null;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-6 space-y-5">
        {/* Start & End Locations with Pin-Drop Fallbacks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Start Location */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className={labelClass}>
                <MapPin className="size-3.5 text-blue-500" /> Start Location *
              </label>
              {startMode === 'search' ? (
                <button
                  type="button"
                  onClick={() => {
                    setStartMode('pin');
                    setActivePinning('start');
                    setTimeout(() => {
                      document.getElementById('safe-route-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }, 50);
                  }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <MapPin className="size-3 text-blue-500" />
                  <span>Can&apos;t find it? Pin on map</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setStartMode('search');
                    if (activePinning === 'start') setActivePinning(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-700 font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Search className="size-3" />
                  <span>Switch to search</span>
                </button>
              )}
            </div>

            {startMode === 'search' ? (
              <SearchBox
                placeholder="Search start point"
                value={value.start?.displayName ?? ''}
                onSelect={(result) => onChange('start', result)}
                onNoResultsClickPin={() => {
                  setStartMode('pin');
                  setActivePinning('start');
                  setTimeout(() => {
                    document.getElementById('safe-route-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 50);
                }}
              />
            ) : (
              <div className="space-y-1.5">
                {!value.start ? (
                  <div
                    onClick={() => {
                      setActivePinning('start');
                      document.getElementById('safe-route-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                    className={cn(
                      'w-full border-2 border-dashed rounded-xl py-2.5 px-3 text-xs flex items-center justify-between transition-all cursor-pointer',
                      activePinning === 'start'
                        ? 'border-blue-500 bg-blue-50/50 text-blue-700 font-semibold ring-2 ring-blue-500/20'
                        : 'border-gray-300 bg-gray-50/80 text-gray-500 hover:border-gray-400'
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-blue-500 animate-bounce" />
                      Click on map below to drop start pin
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">
                      {activePinning === 'start' ? 'Active' : 'Click to Pin'}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={value.start.displayName}
                        onChange={(e) =>
                          onChange('start', {
                            ...value.start!,
                            displayName: e.target.value,
                          })
                        }
                        placeholder="Location label or coordinates"
                        className="flex-1 bg-gray-50/80 border border-gray-200 rounded-xl py-2 px-3 text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setActivePinning('start')}
                        className={cn(
                          'px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 cursor-pointer shrink-0',
                          activePinning === 'start'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white border-gray-200 text-slate-700 hover:bg-gray-50'
                        )}
                        title="Click map to change location"
                      >
                        <MapPin className="size-3" />
                        <span>{activePinning === 'start' ? 'Active' : 'Repin'}</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                      <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                        {value.start.lat.toFixed(5)}, {value.start.lon.toFixed(5)}
                      </span>
                      <span className="text-emerald-600 font-medium flex items-center gap-0.5">
                        <Check className="size-3" /> Pinned
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* End Location */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className={labelClass}>
                <Navigation className="size-3.5 text-red-500" /> End Location *
              </label>
              {endMode === 'search' ? (
                <button
                  type="button"
                  onClick={() => {
                    setEndMode('pin');
                    setActivePinning('end');
                    setTimeout(() => {
                      document.getElementById('safe-route-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }, 50);
                  }}
                  className="text-xs text-red-600 hover:text-red-700 font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <MapPin className="size-3 text-red-500" />
                  <span>Can&apos;t find it? Pin on map</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEndMode('search');
                    if (activePinning === 'end') setActivePinning(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-700 font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Search className="size-3" />
                  <span>Switch to search</span>
                </button>
              )}
            </div>

            {endMode === 'search' ? (
              <SearchBox
                placeholder="Search end point"
                value={value.end?.displayName ?? ''}
                onSelect={(result) => onChange('end', result)}
                onNoResultsClickPin={() => {
                  setEndMode('pin');
                  setActivePinning('end');
                  setTimeout(() => {
                    document.getElementById('safe-route-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 50);
                }}
              />
            ) : (
              <div className="space-y-1.5">
                {!value.end ? (
                  <div
                    onClick={() => {
                      setActivePinning('end');
                      document.getElementById('safe-route-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                    className={cn(
                      'w-full border-2 border-dashed rounded-xl py-2.5 px-3 text-xs flex items-center justify-between transition-all cursor-pointer',
                      activePinning === 'end'
                        ? 'border-red-500 bg-red-50/50 text-red-700 font-semibold ring-2 ring-red-500/20'
                        : 'border-gray-300 bg-gray-50/80 text-gray-500 hover:border-gray-400'
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-red-500 animate-bounce" />
                      Click on map below to drop end pin
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">
                      {activePinning === 'end' ? 'Active' : 'Click to Pin'}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={value.end.displayName}
                        onChange={(e) =>
                          onChange('end', {
                            ...value.end!,
                            displayName: e.target.value,
                          })
                        }
                        placeholder="Location label or coordinates"
                        className="flex-1 bg-gray-50/80 border border-gray-200 rounded-xl py-2 px-3 text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setActivePinning('end')}
                        className={cn(
                          'px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 cursor-pointer shrink-0',
                          activePinning === 'end'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white border-gray-200 text-slate-700 hover:bg-gray-50'
                        )}
                        title="Click map to change location"
                      >
                        <MapPin className="size-3" />
                        <span>{activePinning === 'end' ? 'Active' : 'Repin'}</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                      <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                        {value.end.lat.toFixed(5)}, {value.end.lon.toFixed(5)}
                      </span>
                      <span className="text-emerald-600 font-medium flex items-center gap-0.5">
                        <Check className="size-3" /> Pinned
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Inline Route Error */}
        {value.routeError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-3 text-red-800 text-xs animate-in fade-in duration-200">
            <AlertCircle className="size-4 text-red-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold text-red-900">No drivable route found</p>
              <p className="text-red-700 leading-relaxed">
                {value.routeError}. If you pinned a location off-road, please drag the marker closer to a drivable road.
              </p>
            </div>
          </div>
        )}

        {/* Distance & Duration — computed by OSRM, read-only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1.5 text-slate-800 font-semibold text-xs">Distance (km)</label>
            <div className={readOnlyBoxClass}>
              {value.plannedRoute ? `${value.plannedRoute.distanceKm} km` : value.planning ? 'Planning…' : '—'}
            </div>
          </div>
          <div>
            <label className={labelClass}>
              <Clock className="size-3.5 text-slate-500" /> Duration (min)
            </label>
            <div className={readOnlyBoxClass}>
              {value.plannedRoute ? `${value.plannedRoute.durationMin} min` : value.planning ? 'Planning…' : '—'}
            </div>
          </div>
        </div>

        {/* Interactive Safe Route Map */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold px-0.5">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5 text-blue-500" />
              Safe Route Map & Pin Drop
            </span>
            <span className="text-[11px] text-slate-400 font-normal">
              Click map to set pin · Drag markers to adjust
            </span>
          </div>

          <SafeRouteLocationPickerMap
            start={value.start}
            end={value.end}
            activePinning={activePinning}
            onPinPoint={handlePinPoint}
            onSetActivePinning={setActivePinning}
            routeCoordinates={value.plannedRoute?.coordinates}
            isCalculatingRoute={value.planning}
            routeError={value.routeError}
            statusColor={value.status_color}
          />
        </div>

        {/* Status Dropdown */}
        <div>
          <label className="block mb-1.5 text-slate-800 font-semibold text-xs">Status</label>
          <select
            value={value.status_color}
            onChange={(e) => onChange('status_color', e.target.value as RouteStatus)}
            className={cn(
              'w-full bg-gray-50/80 border rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 transition-all cursor-pointer font-medium',
              STATUS_META[value.status_color].selectClass
            )}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {STATUS_META[status].label}
              </option>
            ))}
          </select>
        </div>

        {/* Assigned Users — picked once on trip creation, reused here */}
        <div>
          <label className="flex items-center justify-between mb-1.5 text-slate-800 font-semibold text-xs">
            <span className="flex items-center gap-1.5">
              <Users className="size-3.5 text-violet-500" /> Assigned Users
            </span>
            <span className="text-[10px] font-medium text-slate-400">{value.worker_ids.length} assigned</span>
          </label>

          <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/40">
            {assignedUsers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {assignedUsers.map((user, index) => (
                  <span
                    key={user.id}
                    className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full py-1 pl-1 pr-3 text-xs"
                  >
                    <span className="size-6 rounded-full bg-violet-600 text-white flex items-center justify-center text-[10px] font-bold">
                      {user.initials}
                    </span>
                    <span className="font-semibold text-slate-800">{user.name}</span>
                    <span className="text-[10px] text-gray-400">
                      worker id: #{workerIdFor(user.id, index)}
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">No users were assigned on trip creation.</p>
            )}
          </div>
        </div>

        {/* Errors / hints */}
        {submitError && <p className="text-xs text-red-600">{submitError}</p>}
        {!submitError && saveHint && (
          <p className={cn('text-xs', value.routeError ? 'text-red-600' : 'text-slate-400')}>{saveHint}</p>
        )}

        {/* Dynamic Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onSave}
            disabled={!canSave}
            className="w-full sm:flex-1 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            Save Route
          </button>

          {!hasRoutes ? (
            <button
              type="button"
              onClick={onSkip}
              className="w-full sm:flex-1 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-slate-700 font-semibold rounded-xl shadow-sm transition-all text-sm cursor-pointer"
            >
              Continue Without Safe Route
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:flex-1 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-slate-700 font-semibold rounded-xl shadow-sm transition-all text-sm cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
