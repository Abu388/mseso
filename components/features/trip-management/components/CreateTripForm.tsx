'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from '@tanstack/react-form';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import {
  Search,
  Loader2,
  ArrowLeft,
  MapPin,
  CalendarDays,
  FileText,
  Shield,
  Paperclip,
  Users,
  CheckCircle2,
  AlertCircle,
  Check,
  Navigation,
} from 'lucide-react';
import { mockUsersList } from '@/services/mock/trip.mock';
import { useCreateTrip } from '@/hooks/queries/useTrips';
import { getRoute } from '@/services/map/route';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { SafeRouteAssignment, SafeRouteSegment } from '../safe-route';
import { saveTripAssignedUsers } from '../safe-route/storage';
import { useRouter } from 'next/navigation';
import type { TripCreateInput } from '@/types/trip';
import type { GeocodeResult, RouteResult } from '@/types/map';
import SearchBox from '@/components/Map/controls/SearchBox';
import { TripLocationPickerMap } from './TripLocationPickerMap';

const geocodeResultSchema = z.object({
  placeId: z.number(),
  displayName: z.string().min(1, 'Location name is required'),
  lat: z.number(),
  lon: z.number(),
});

const createTripSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  origin: geocodeResultSchema.nullable().refine((val): val is GeocodeResult => val !== null, {
    message: 'Start location is required',
  }),
  destination: geocodeResultSchema.nullable().refine((val): val is GeocodeResult => val !== null, {
    message: 'End location is required',
  }),
  description: z.string(),
  risk_level: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  assignedUserIds: z.array(z.string()).min(1, 'Assign at least one user'),
});

type CreateTripFormValues = {
  title: string;
  start_date: string;
  end_date: string;
  origin: GeocodeResult | null;
  destination: GeocodeResult | null;
  description: string;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assignedUserIds: string[];
};

export const CreateTripForm = () => {
  const router = useRouter();
  const [userSearch, setUserSearch] = useState('');

  // Mode toggles for Start and End location picking (Search vs Pin-drop)
  const [startMode, setStartMode] = useState<'search' | 'pin'>('search');
  const [endMode, setEndMode] = useState<'search' | 'pin'>('search');

  // Currently active pinning target on the map
  const [activePinning, setActivePinning] = useState<'origin' | 'destination' | null>(null);

  // Track our wizard state
  const [step, setStep] = useState<1 | 2>(1);
  const [createdTripId, setCreatedTripId] = useState<number | null>(null);

  const createTripMutation = useCreateTrip();

  const defaultValues: CreateTripFormValues = {
    title: '',
    start_date: '',
    end_date: '',
    origin: null,
    destination: null,
    description: '',
    risk_level: 'LOW',
    assignedUserIds: [],
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: createTripSchema,
    },
    onSubmit: async ({ value }) => {
      if (!value.origin || !value.destination) return;

      // 1. Calculate or fetch the road route from OSRM
      let route: RouteResult;
      try {
        route = await getRoute(
          { lat: value.origin.lat, lon: value.origin.lon },
          { lat: value.destination.lat, lon: value.destination.lon }
        );
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'No drivable route found';
        toast.error(errorMsg);
        return;
      }

      // 2. Map the frontend form values to the exact shape FastAPI expects
      // route.coordinates are [lat, lon]; GeoJSON requires [lon, lat]
      const payload: TripCreateInput = {
        admin_id: 1, // Hardcoded for now until auth is added
        title: value.title,
        description: value.description || null,
        start_label: value.origin.displayName,
        end_label: value.destination.displayName,
        start_date: value.start_date,
        end_date: value.end_date,
        risk_level: value.risk_level,
        worker_ids: value.assignedUserIds.map((id, index) => parseInt(id.replace(/\D/g, '')) || index + 1),
        geojson_geometry: {
          type: 'LineString',
          coordinates: route.coordinates.map(([lat, lon]) => [lon, lat]),
        },
      };

      try {
        // 3. Send it to the real backend
        const response = await createTripMutation.mutateAsync(payload);

        // 4. Save assigned users for Step 2 safe-route assignment
        const selectedUsers = mockUsersList.filter((u) => value.assignedUserIds.includes(u.id));
        saveTripAssignedUsers(String(response.id), selectedUsers);

        // 5. Save the returned numerical database ID & move to Safe Route step
        setCreatedTripId(response.id);
        setStep(2);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to create trip';
        toast.error(errorMsg);
      }
    },
  });

  const currentOrigin = form.state.values.origin;
  const currentDestination = form.state.values.destination;

  // Reactively calculate OSRM road route using TanStack Query
  const {
    data: plannedRoute,
    isLoading: isCalculatingRoute,
    error: routeQueryError,
  } = useQuery<RouteResult, Error>({
    queryKey: ['osrm-route', currentOrigin?.lat, currentOrigin?.lon, currentDestination?.lat, currentDestination?.lon],
    queryFn: () => {
      if (!currentOrigin || !currentDestination) throw new Error('Origin and destination required');
      return getRoute(
        { lat: currentOrigin.lat, lon: currentOrigin.lon },
        { lat: currentDestination.lat, lon: currentDestination.lon }
      );
    },
    enabled: !!currentOrigin && !!currentDestination,
    staleTime: 60_000,
    retry: false,
  });

  const activeRoute = currentOrigin && currentDestination ? plannedRoute ?? null : null;
  const activeRouteError =
    currentOrigin && currentDestination && routeQueryError ? routeQueryError.message : null;

  // Handle dropping or dragging a pin on the interactive map
  const handlePinPoint = (type: 'origin' | 'destination', coords: { lat: number; lon: number }) => {
    const formattedCoords = `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`;
    const geocodeResult: GeocodeResult = {
      placeId: Date.now(),
      displayName: formattedCoords,
      lat: coords.lat,
      lon: coords.lon,
    };

    if (type === 'origin') {
      form.setFieldValue('origin', geocodeResult);
      if (endMode === 'pin' && !form.state.values.destination) {
        setActivePinning('destination');
      } else {
        setActivePinning(null);
      }
    } else {
      form.setFieldValue('destination', geocodeResult);
      if (startMode === 'pin' && !form.state.values.origin) {
        setActivePinning('origin');
      } else {
        setActivePinning(null);
      }
    }
  };

  const filteredUsers = mockUsersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  // --- Step 2 Handlers ---
  const handleCompleteSafeRoutes = async (routes: SafeRouteSegment[]) => {
    console.log(`Saved ${routes.length} safe routes for Trip ID: ${createdTripId}`);
    router.push('/trip-management');
  };

  const handleSkipSafeRoutes = () => {
    router.push('/trip-management');
  };

  // --- Render Step 2: Safe Route Assignment ---
  if (step === 2 && createdTripId !== null) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up">
        {/* Success Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
          <div className="size-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-6 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-bold text-emerald-900">Trip Created Successfully!</h3>
            <p className="text-sm text-emerald-700">Trip ID: {createdTripId}</p>
          </div>
        </div>

        {/* Load the Safe Route Component, passing the real tripId */}
        <SafeRouteAssignment
          tripId={createdTripId}
          onComplete={handleCompleteSafeRoutes}
          onSkip={handleSkipSafeRoutes}
        />
      </div>
    );
  }

  // --- Render Step 1: Trip Form ---
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/trip-management"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back to Trips
      </Link>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-blue-50 via-white to-indigo-50/30" />
          <div className="relative flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-blue-600 shadow-lg shadow-blue-600/25">
              <MapPin className="size-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Create New Trip</h2>
              <p className="text-sm text-gray-500 mt-0.5">Fill in the details below to schedule a new trip</p>
            </div>
          </div>
        </div>

        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6" />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="p-6 space-y-6 text-sm font-medium text-slate-700"
        >
          {/* Section: Trip Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="size-4 text-blue-500" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Trip Details</h3>
            </div>

            <form.Field name="title">
              {(field) => (
                <div>
                  <label className="block mb-1.5 text-slate-800 font-semibold text-xs">Trip Title *</label>
                  <input
                    type="text"
                    name="tripTitle"
                    autoComplete="off"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="e.g., Supply Run to Adama"
                    className={cn(
                      'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all',
                      field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                    )}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-500 text-[11px] mt-1">{String(field.state.meta.errors[0])}</p>
                  )}
                </div>
              )}
            </form.Field>

            <div className="grid grid-cols-2 gap-3">
              <form.Field name="start_date">
                {(field) => (
                  <div>
                    <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                      <CalendarDays className="size-3.5 text-blue-500" />
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={cn(
                        'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all scheme-light',
                        field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                      )}
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-500 text-[11px] mt-1">{String(field.state.meta.errors[0])}</p>
                    )}
                  </div>
                )}
              </form.Field>
              <form.Field name="end_date">
                {(field) => (
                  <div>
                    <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                      <CalendarDays className="size-3.5 text-indigo-500" />
                      End Date
                    </label>
                    <input
                      type="date"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={cn(
                        'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all scheme-light',
                        field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                      )}
                    />
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-500 text-[11px] mt-1">{String(field.state.meta.errors[0])}</p>
                    )}
                  </div>
                )}
              </form.Field>
            </div>

            {/* Start & End Location Pickers with Pin-Drop Fallbacks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Start Location Field */}
              <form.Field name="origin">
                {(field) => (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-slate-800 font-semibold text-xs">
                        <MapPin className="size-3.5 text-emerald-500" />
                        Start Location *
                      </label>
                      {startMode === 'search' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setStartMode('pin');
                            setActivePinning('origin');
                            setTimeout(() => {
                              document.getElementById('trip-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
                            if (activePinning === 'origin') setActivePinning(null);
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
                        placeholder="Search starting location..."
                        value={field.state.value?.displayName ?? ''}
                        onSelect={(result) => field.handleChange(result)}
                        onNoResultsClickPin={() => {
                          setStartMode('pin');
                          setActivePinning('origin');
                          setTimeout(() => {
                            document.getElementById('trip-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                          }, 50);
                        }}
                      />
                    ) : (
                      <div className="space-y-1.5">
                        {!field.state.value ? (
                          <div
                            onClick={() => {
                              setActivePinning('origin');
                              document.getElementById('trip-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                            }}
                            className={cn(
                              'w-full border-2 border-dashed rounded-xl py-2.5 px-3 text-xs flex items-center justify-between transition-all cursor-pointer',
                              activePinning === 'origin'
                                ? 'border-blue-500 bg-blue-50/50 text-blue-700 font-semibold ring-2 ring-blue-500/20'
                                : 'border-gray-300 bg-gray-50/80 text-gray-500 hover:border-gray-400'
                            )}
                          >
                            <span className="flex items-center gap-1.5">
                              <MapPin className="size-3.5 text-blue-500 animate-bounce" />
                              Click on map below to drop start pin
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">
                              {activePinning === 'origin' ? 'Active' : 'Click to Pin'}
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={field.state.value.displayName}
                                onChange={(e) =>
                                  field.handleChange({
                                    ...field.state.value!,
                                    displayName: e.target.value,
                                  })
                                }
                                placeholder="Location label or coordinates"
                                className="flex-1 bg-gray-50/80 border border-gray-200 rounded-xl py-2 px-3 text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
                              />
                              <button
                                type="button"
                                onClick={() => setActivePinning('origin')}
                                className={cn(
                                  'px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 cursor-pointer shrink-0',
                                  activePinning === 'origin'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white border-gray-200 text-slate-700 hover:bg-gray-50'
                                )}
                                title="Click map to change location"
                              >
                                <MapPin className="size-3" />
                                <span>{activePinning === 'origin' ? 'Active' : 'Repin'}</span>
                              </button>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                {field.state.value.lat.toFixed(5)}, {field.state.value.lon.toFixed(5)}
                              </span>
                              <span className="text-emerald-600 font-medium flex items-center gap-0.5">
                                <Check className="size-3" /> Pinned
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-500 text-[11px] mt-1">{String(field.state.meta.errors[0])}</p>
                    )}
                  </div>
                )}
              </form.Field>

              {/* End Location Field */}
              <form.Field name="destination">
                {(field) => (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-slate-800 font-semibold text-xs">
                        <MapPin className="size-3.5 text-red-500" />
                        End Location *
                      </label>
                      {endMode === 'search' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEndMode('pin');
                            setActivePinning('destination');
                            setTimeout(() => {
                              document.getElementById('trip-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
                            if (activePinning === 'destination') setActivePinning(null);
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
                        placeholder="Search destination..."
                        value={field.state.value?.displayName ?? ''}
                        onSelect={(result) => field.handleChange(result)}
                        onNoResultsClickPin={() => {
                          setEndMode('pin');
                          setActivePinning('destination');
                          setTimeout(() => {
                            document.getElementById('trip-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                          }, 50);
                        }}
                      />
                    ) : (
                      <div className="space-y-1.5">
                        {!field.state.value ? (
                          <div
                            onClick={() => {
                              setActivePinning('destination');
                              document.getElementById('trip-location-picker-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                            }}
                            className={cn(
                              'w-full border-2 border-dashed rounded-xl py-2.5 px-3 text-xs flex items-center justify-between transition-all cursor-pointer',
                              activePinning === 'destination'
                                ? 'border-red-500 bg-red-50/50 text-red-700 font-semibold ring-2 ring-red-500/20'
                                : 'border-gray-300 bg-gray-50/80 text-gray-500 hover:border-gray-400'
                            )}
                          >
                            <span className="flex items-center gap-1.5">
                              <MapPin className="size-3.5 text-red-500 animate-bounce" />
                              Click on map below to drop end pin
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">
                              {activePinning === 'destination' ? 'Active' : 'Click to Pin'}
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={field.state.value.displayName}
                                onChange={(e) =>
                                  field.handleChange({
                                    ...field.state.value!,
                                    displayName: e.target.value,
                                  })
                                }
                                placeholder="Location label or coordinates"
                                className="flex-1 bg-gray-50/80 border border-gray-200 rounded-xl py-2 px-3 text-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
                              />
                              <button
                                type="button"
                                onClick={() => setActivePinning('destination')}
                                className={cn(
                                  'px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 cursor-pointer shrink-0',
                                  activePinning === 'destination'
                                    ? 'bg-red-600 text-white border-red-600'
                                    : 'bg-white border-gray-200 text-slate-700 hover:bg-gray-50'
                                )}
                                title="Click map to change location"
                              >
                                <MapPin className="size-3" />
                                <span>{activePinning === 'destination' ? 'Active' : 'Repin'}</span>
                              </button>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                {field.state.value.lat.toFixed(5)}, {field.state.value.lon.toFixed(5)}
                              </span>
                              <span className="text-emerald-600 font-medium flex items-center gap-0.5">
                                <Check className="size-3" /> Pinned
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {field.state.meta.errors.length > 0 && (
                      <p className="text-red-500 text-[11px] mt-1">{String(field.state.meta.errors[0])}</p>
                    )}
                  </div>
                )}
              </form.Field>
            </div>

            {/* Road Route Calculation Status & Inline Error Feedback */}
            {activeRouteError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-3 text-red-800 text-xs animate-in fade-in duration-200">
                <AlertCircle className="size-4 text-red-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-red-900">No drivable route found</p>
                  <p className="text-red-700 leading-relaxed">
                    {activeRouteError}. If you pinned a location off-road, please drag the marker closer to a drivable road.
                  </p>
                </div>
              </div>
            )}

            {activeRoute && !activeRouteError && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center justify-between text-xs animate-in fade-in duration-200">
                <div className="flex items-center gap-2 text-blue-900 font-semibold">
                  <Navigation className="size-4 text-blue-600" />
                  <span>OSRM Road-Following Route Active</span>
                </div>
                <div className="flex items-center gap-3 text-blue-800 font-medium">
                  <span>{(activeRoute.distanceMeters / 1000).toFixed(1)} km</span>
                  <span>•</span>
                  <span>~{Math.round(activeRoute.durationSeconds / 60)} min drive</span>
                </div>
              </div>
            )}

            {/* Interactive Pin-Drop & Route Preview Map */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-600 font-semibold px-0.5">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-blue-500" />
                  Location Map & Pin Drop
                </span>
                <span className="text-[11px] text-slate-400 font-normal">
                  Click map to set pin · Drag markers to adjust
                </span>
              </div>

              <TripLocationPickerMap
                origin={form.state.values.origin}
                destination={form.state.values.destination}
                activePinning={activePinning}
                onPinPoint={handlePinPoint}
                onSetActivePinning={setActivePinning}
                routeCoordinates={activeRoute?.coordinates}
                isCalculatingRoute={isCalculatingRoute}
                routeError={activeRouteError}
              />
            </div>
          </div>

          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

          {/* Section: Classification */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Shield className="size-4 text-amber-500" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Classification</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <form.Field name="risk_level">
                {(field) => (
                  <div>
                    <label className="block mb-1.5 text-slate-800 font-semibold text-xs">Risk Level</label>
                    <select
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value as CreateTripFormValues['risk_level'])}
                      className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all cursor-pointer"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                )}
              </form.Field>

              <div>
                <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                  <Paperclip className="size-3.5 text-slate-400" />
                  Documents
                </label>
                <input
                  type="file"
                  className="w-full text-[11px] file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100 cursor-pointer border border-gray-200 rounded-xl py-2 px-3 bg-gray-50/80"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

          {/* Section: Description */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="size-4 text-indigo-500" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Description</h3>
            </div>

            <form.Field name="description">
              {(field) => (
                <textarea
                  rows={3}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Describe the objectives, security notes, or itinerary for this trip..."
                  className="w-full bg-gray-50/80 border border-gray-200 rounded-xl p-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all resize-none"
                />
              )}
            </form.Field>
          </div>

          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

          {/* Section: Assign Users */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Users className="size-4 text-violet-500" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Assign Users</h3>
            </div>

            <form.Field name="assignedUserIds">
              {(field) => (
                <div>
                  <div className="border border-gray-200 rounded-xl p-3 space-y-3 bg-gray-50/40">
                    <div className="relative">
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search users by name or email"
                        className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-3 pr-9 text-sm text-slate-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                      <Search className="size-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    </div>

                    <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                      {filteredUsers.map((user) => {
                        const isChecked = field.state.value.includes(user.id);
                        return (
                          <div
                            key={user.id}
                            onClick={() => {
                              const updated = isChecked
                                ? field.state.value.filter((id) => id !== user.id)
                                : [...field.state.value, user.id];
                              field.handleChange(updated);
                            }}
                            className={cn(
                              'flex items-center justify-between p-2.5 rounded-xl cursor-pointer border transition-all',
                              isChecked
                                ? 'bg-blue-50/80 border-blue-200 ring-1 ring-blue-100'
                                : 'bg-white border-transparent hover:bg-slate-50 hover:border-gray-100'
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  'size-5 rounded-md border-2 flex items-center justify-center transition-all',
                                  isChecked
                                    ? 'bg-blue-600 border-blue-600'
                                    : 'border-gray-300 bg-white'
                                )}
                              >
                                {isChecked && (
                                  <svg className="size-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                              <div
                                className={cn(
                                  'size-9 rounded-full flex items-center justify-center text-[11px] font-bold transition-all',
                                  isChecked
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                                    : 'bg-gray-100 text-slate-700'
                                )}
                              >
                                {user.initials}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 text-xs">{user.name}</p>
                                <p className="text-[10px] text-gray-400">{user.email}</p>
                              </div>
                            </div>
                            <span
                              className={cn(
                                'text-[10px] px-2 py-0.5 rounded-full font-medium transition-all',
                                isChecked
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-gray-100 text-slate-600'
                              )}
                            >
                              {user.role}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-500 text-[11px] mt-1.5">{String(field.state.meta.errors[0])}</p>
                  )}
                </div>
              )}
            </form.Field>
          </div>

          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={createTripMutation.isPending || isCalculatingRoute || !!activeRouteError}
              className="px-6 py-2.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {(createTripMutation.isPending || isCalculatingRoute) && <Loader2 className="size-4 animate-spin" />}
              {isCalculatingRoute ? 'Calculating Route...' : 'Create Trip'}
            </button>
            <Link
              href="/trip-management"
              className="px-5 py-2.5 bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 font-semibold rounded-xl shadow-sm transition-all"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};