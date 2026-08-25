'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Plus, MapPin, ShieldAlert, ShieldCheck, Shield } from 'lucide-react';
import { useTripsData } from '@/hooks/queries/useTrips';
import { useDeleteTrip } from '@/hooks/mutations/trip/useDeleteTrip';
import { Trip } from '@/types/trip';
import { TripListTable } from './components/TripListTable';
import { TripMapPreview } from './components/TripMapPreview';
import { ViewTripModal } from './components/ViewTripModal';
import { EditTripModal } from './components/EditTripModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';

export default function TripManagementFeature() {
  const { data: trips, isLoading } = useTripsData();
  const deleteTripMutation = useDeleteTrip();

  const [viewTrip, setViewTrip] = useState<Trip | null>(null);
  const [editTrip, setEditTrip] = useState<Trip | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const findTrip = (id: number) => trips?.find((t) => t.id === id) ?? null;

  const handleView = (id: number) => setViewTrip(findTrip(id));
  const handleEdit = (id: number) => setEditTrip(findTrip(id));
  const handleDelete = (id: number) => setDeleteTargetId(id);

  const handleConfirmDelete = async () => {
    if (deleteTargetId !== null) {
      try {
        await deleteTripMutation.mutateAsync(deleteTargetId);
      } catch (error) {
        console.error('Failed to delete trip:', error);
      } finally {
        setDeleteTargetId(null);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-gray-400 gap-3">
        <div className="relative">
          <Loader2 className="animate-spin size-8 text-blue-600" />
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-400/20 size-8" />
        </div>
        <p className="text-sm font-medium">Loading Trip Suite...</p>
      </div>
    );
  }

  const allTrips = trips ?? [];
  const lowRiskCount = allTrips.filter((t) => t.risk_level === 'LOW').length;
  const mediumRiskCount = allTrips.filter((t) => t.risk_level === 'MEDIUM').length;
  const highRiskCount = allTrips.filter((t) => t.risk_level === 'HIGH' || t.risk_level === 'CRITICAL').length;

  return (
    <div className="p-8 bg-slate-50/50 min-h-screen space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md">
            TRIP MANAGEMENT SUITE
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Trip Management Control Center</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage, monitor, and optimize trips for safety and efficiency.</p>
        </div>
        <Link
          href="/trip-management/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/30 transition-all shrink-0"
        >
          <Plus className="size-4 stroke-[2.5]" />
          Create Trip
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-blue-50">
              <MapPin className="size-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{allTrips.length}</p>
              <p className="text-[11px] font-medium text-slate-400">Total Trips</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-50">
              <ShieldCheck className="size-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-emerald-600">{lowRiskCount}</p>
              <p className="text-[11px] font-medium text-slate-400">Low Risk</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-amber-50">
              <Shield className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-amber-600">{mediumRiskCount}</p>
              <p className="text-[11px] font-medium text-slate-400">Medium Risk</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-red-50">
              <ShieldAlert className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-red-600">{highRiskCount}</p>
              <p className="text-[11px] font-medium text-slate-400">High / Critical</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table + Map Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <TripListTable
            data={allTrips}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
            selectedTripId={selectedTrip?.id ?? null}
            onSelectTrip={setSelectedTrip}
          />
        </div>
        <div>
          <TripMapPreview selectedTrip={selectedTrip} />
        </div>
      </div>

      {/* Modals */}
      <ViewTripModal
        isOpen={viewTrip !== null}
        onClose={() => setViewTrip(null)}
        trip={viewTrip}
      />

      <EditTripModal
        isOpen={editTrip !== null}
        onClose={() => setEditTrip(null)}
        trip={editTrip}
      />

      <ConfirmDeleteModal
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        tripId={deleteTargetId !== null ? `#${deleteTargetId}` : ''}
        isPending={deleteTripMutation.isPending}
      />
    </div>
  );
}
