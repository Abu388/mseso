'use client';

import { useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import { ColumnFiltersState } from '@tanstack/react-table';
import { useIncidentsData } from '@/hooks/queries/useIncidents';
import { useDeleteIncident } from '@/hooks/mutations/useDeleteIncident';
import { useUpdateIncident } from '@/hooks/mutations/useUpdateIncident';
import { Incident, IncidentStatus } from '@/types/incident';
import { IncidentToolbar } from './components/IncidentToolbar';
import { IncidentTable } from './components/IncidentTable';
import { ReportIncidentModal } from './components/ReportIncidentModal';
import { ViewIncidentModal } from './components/ViewIncidentModal';
import { EditIncidentModal } from './components/EditIncidentModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';

export default function IncidentManagementFeature() {
  const { data: incidents, isLoading, error } = useIncidentsData();
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({
    date: false,
    location: false,
    description: false,
    lastUpdate: false
  });

  const [viewIncident, setViewIncident] = useState<Incident | null>(null);
  const [editIncident, setEditIncident] = useState<Incident | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  const deleteMutation = useDeleteIncident(() => {
    setDeleteTargetId(null);
  });

  const updateMutation = useUpdateIncident(() => {
    setStatusUpdatingId(null);
  });

  const findIncident = (id: string) => incidents?.find((inc) => inc.id === id) ?? null;

  const handleView = (id: string) => {
    setViewIncident(findIncident(id));
  };

  const handleEdit = (id: string) => {
    setEditIncident(findIncident(id));
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
  };

  const handleConfirmDelete = () => {
    if (deleteTargetId) {
      deleteMutation.mutate(deleteTargetId);
    }
  };

  const handleStatusChange = (id: string, newStatus: IncidentStatus) => {
    const incident = findIncident(id);
    if (!incident) return;
    setStatusUpdatingId(id);
    updateMutation.mutate({
      id,
      date: incident.date,
      time: incident.time,
      type: incident.type,
      severity: incident.severity,
      location: incident.location,
      description: incident.description,
      status: newStatus,
      assignedTo: incident.assignedTo,
      lastUpdate: new Date().toLocaleString()
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-400 gap-4">
        <div className="relative">
          <Loader2 className="animate-spin size-8 text-blue-600" />
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-400/20 size-8" />
        </div>
        <p className="text-sm font-medium">Loading Incidents Data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-red-500 gap-4 bg-red-50/50 rounded-3xl p-8 border border-red-100">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100">
          <AlertTriangle className="size-7" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-base text-red-700">Connection Error</p>
          <p className="text-sm text-red-400 mt-1">Failed to load incident management records.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in-up">
      <IncidentToolbar
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
        onAddIncidentClick={() => setIsReportModalOpen(true)}
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={setColumnVisibility}
        columnFilters={columnFilters}
        onColumnFiltersChange={setColumnFilters}
      />

      <IncidentTable
        data={incidents ?? []}
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
        columnFilters={columnFilters}
        onColumnFiltersChange={setColumnFilters}
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={setColumnVisibility}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
        statusUpdatingId={statusUpdatingId}
      />

      <ReportIncidentModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />

      <ViewIncidentModal
        isOpen={viewIncident !== null}
        onClose={() => setViewIncident(null)}
        incident={viewIncident}
        onStatusChange={handleStatusChange}
        statusUpdatingId={statusUpdatingId}
      />

      <EditIncidentModal
        isOpen={editIncident !== null}
        onClose={() => setEditIncident(null)}
        incident={editIncident}
      />

      <ConfirmDeleteModal
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        incidentId={deleteTargetId ?? ''}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
