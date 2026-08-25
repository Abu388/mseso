'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Loader2, Users, Shield, MapPin, Radio, AlertCircle, RefreshCw } from 'lucide-react';
import { useStaffTracking } from '@/hooks/queries/useStaffTracking';
import { StaffListPanel } from './components/StaffListPanel';
import { TripFilters } from './components/TripFilters';
import { TelemetryPanel } from './components/TelemetryPanel';

const StaffMap = dynamic(() => import('./components/StaffMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full min-h-[600px] rounded-2xl bg-slate-100 border border-gray-100 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="size-6 text-blue-500 animate-spin mx-auto mb-2" />
        <p className="text-xs text-slate-400">Loading map...</p>
      </div>
    </div>
  ),
});

function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-xl bg-gray-200 animate-pulse" />
        <div className="space-y-1.5">
          <div className="h-6 w-12 bg-gray-200 rounded-md animate-pulse" />
          <div className="h-3 w-20 bg-gray-100 rounded-md animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function StaffTrackingView() {
  const { data, isLoading, error, refetch } = useStaffTracking();
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [filters, setFilters] = useState<{ status: 'all' | 'Online' | 'On Trip' | 'Offline'; role: string }>({ status: 'all', role: 'all' });

  const filteredStaff = useMemo(() => {
    if (!data) return [];
    return data.staff.filter((s) => {
      if (filters.status !== 'all' && s.status !== filters.status) return false;
      if (filters.role !== 'all' && s.role !== filters.role) return false;
      return true;
    });
  }, [data, filters]);

  const selectedStaff = data?.staff.find((s) => s.id === selectedStaffId) ?? null;
  const selectedTelemetry = selectedStaffId ? data?.telemetryMap[selectedStaffId] ?? null : null;
  const selectedHistory = selectedStaffId ? data?.historyMap[selectedStaffId] ?? [] : [];

  const onlineCount = data?.staff.filter((s) => s.status === 'Online').length ?? 0;
  const onTripCount = data?.staff.filter((s) => s.status === 'On Trip').length ?? 0;
  const offlineCount = data?.staff.filter((s) => s.status === 'Offline').length ?? 0;

  if (isLoading) {
    return (
      <div className="p-6 bg-slate-50/50 min-h-screen space-y-6">
        <div className="space-y-2">
          <div className="h-4 w-40 bg-gray-200 rounded-md animate-pulse" />
          <div className="h-7 w-56 bg-gray-200 rounded-md animate-pulse" />
          <div className="h-3 w-72 bg-gray-100 rounded-md animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="flex gap-5 min-h-[600px]">
          <div className="w-80 space-y-4 shrink-0">
            <div className="h-28 bg-gray-200 rounded-2xl animate-pulse" />
            <div className="h-96 bg-gray-200 rounded-2xl animate-pulse" />
          </div>
          <div className="flex-1 bg-gray-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-gray-400 gap-4">
        <div className="flex items-center justify-center size-14 rounded-2xl bg-red-50">
          <AlertCircle className="size-7 text-red-500" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-slate-800">Unable to load staff tracking</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md">{error.message || 'An error occurred while fetching data'}</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/20"
        >
          <RefreshCw className="size-4" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-50/50 min-h-screen space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-md">
            STAFF TRACKING MODULE
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Live Staff Monitoring</h1>
          <p className="text-xs text-slate-500 mt-0.5">Real-time location, telemetry, and geofence alerts for all field staff.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live — updates every 5s
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-blue-50">
              <Users className="size-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{data?.staff.length ?? 0}</p>
              <p className="text-[11px] font-medium text-slate-400">Total Staff</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-50">
              <Radio className="size-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-emerald-600">{onlineCount}</p>
              <p className="text-[11px] font-medium text-slate-400">Online</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-amber-50">
              <MapPin className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-amber-600">{onTripCount}</p>
              <p className="text-[11px] font-medium text-slate-400">On Trip</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-slate-100">
              <Shield className="size-5 text-slate-500" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-500">{offlineCount}</p>
              <p className="text-[11px] font-medium text-slate-400">Offline</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout: Sidebar + Map + Bottom Telemetry */}
      <div className="flex flex-col xl:flex-row gap-5">
        {/* Left Sidebar — Filters + Staff List (scrollable) */}
        <div className="w-full xl:w-80 shrink-0 flex flex-col gap-4 xl:self-stretch xl:min-h-0">
          <TripFilters onFilterChange={setFilters} initialFilters={filters} />
          <div className="flex-1 min-h-0">
            <StaffListPanel
              staff={filteredStaff}
              selectedStaffId={selectedStaffId}
              onSelectStaff={setSelectedStaffId}
            />
          </div>
        </div>

        {/* Right Area — Map (top) + Telemetry Strip (bottom) */}
        <div className="flex-1 flex flex-col gap-5 min-w-0">
          {/* Map — takes up most of the space */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex-1 min-h-[500px]">
            <StaffMap
              staff={filteredStaff}
              selectedStaffId={selectedStaffId}
              zones={data?.zones ?? []}
              historyMap={data?.historyMap ?? {}}
              onSelectStaff={setSelectedStaffId}
            />
          </div>

          {/* Bottom Telemetry Strip — horizontal 3-column */}
          <TelemetryPanel
            telemetry={selectedTelemetry}
            alerts={data?.alerts ?? []}
            history={selectedHistory}
            selectedStaffName={selectedStaff?.name ?? ''}
          />
        </div>
      </div>
    </div>
  );
}
