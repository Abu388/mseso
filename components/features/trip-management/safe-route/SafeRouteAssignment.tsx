'use client';

import { useCallback, useState } from 'react';
import { INITIAL_FORM_STATE } from './constants';
import { SafeRouteHeader } from './SafeRouteHeader';
import { RouteForm } from './RouteForm';
import { AssignedRouteList } from './AssignedRouteList';
import { useAssignRoute } from '@/hooks/mutations/useAssignRoute';
import { getTripAssignedUsers, workerIdFor } from './storage';
import type { AssignRouteInput, RouteFormData, SafeRouteSegment, SafeRouteAssignmentProps } from './types';

export const SafeRouteAssignment = ({ tripId, onComplete, onSkip }: SafeRouteAssignmentProps) => {
  const [assignedRoutes, setAssignedRoutes] = useState<SafeRouteSegment[]>([]);
  const [formData, setFormData] = useState<RouteFormData>(() => {
    // Users are assigned once on the trip-creation step and carried over here
    // via localStorage — every route saved in this step is linked to them.
    const assignedUsers = getTripAssignedUsers();
    return {
      ...INITIAL_FORM_STATE,
      worker_ids: assignedUsers.map((user, index) => workerIdFor(user.id, index)),
    };
  });
  const [formResetKey, setFormResetKey] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const assignRoute = useAssignRoute();

  const handleInputChange = useCallback(
    <K extends keyof RouteFormData>(field: K, value: RouteFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const resetForm = () => {
    // Keep the users assigned on trip creation — they apply to every route
    // saved in this step.
    setFormData((prev) => ({ ...INITIAL_FORM_STATE, worker_ids: prev.worker_ids }));
    setSubmitError(null);
    // Remount RouteForm so the SearchBoxes (which own their own text state)
    // clear along with everything else.
    setFormResetKey((key) => key + 1);
  };

  const handleSaveRoute = () => {
    const { start, end, plannedRoute } = formData;
    if (!start || !end || !plannedRoute) return;

    // 2. Update the payload to send trip_id instead of worker_ids
    const payload: AssignRouteInput = {
      trip_id: tripId, // Use the ID passed from the Trip form!
      status_color: formData.status_color,
      start_label: start.displayName,
      end_label: end.displayName,
      distance_km: plannedRoute.distanceKm,
      duration_minutes: plannedRoute.durationMin,
      geojson_geometry: {
        type: 'LineString',
        coordinates: plannedRoute.coordinates.map(([lat, lon]) => [lon, lat]),
      },
    };

    setSubmitError(null);
    assignRoute.mutate(payload, {
      // Only add the route to the visible list once the server has actually
      // confirmed the save — never optimistically. The segment is rebuilt
      // from the payload we sent plus the returned batch_id.
      onSuccess: (response) => {
        const saved: SafeRouteSegment = {
          batch_id: response.batch_id,
          status_color: payload.status_color,
          start_label: payload.start_label,
          end_label: payload.end_label,
          distance_km: payload.distance_km,
          duration_minutes: payload.duration_minutes,
          geometry: payload.geojson_geometry,
          worker_ids: formData.worker_ids,
        };
        setAssignedRoutes((prev) => [...prev, saved]);
        resetForm();
      },
      // On failure, keep the form filled so the admin can retry without
      // re-entering anything — nothing is silently lost.
      onError: (error: Error) => {
        setSubmitError(`Failed to save route: ${error.message}. Try again.`);
      },
    });
  };

  const handleRemoveRoute = (batchId: string) => {
    setAssignedRoutes((prev) => prev.filter((route) => route.batch_id !== batchId));
  };

  const hasRoutes = assignedRoutes.length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <SafeRouteHeader />

      <RouteForm
        key={formResetKey}
        value={formData}
        hasRoutes={hasRoutes}
        isSubmitting={assignRoute.isPending}
        submitError={submitError}
        onChange={handleInputChange}
        onSave={handleSaveRoute}
        onCancel={resetForm}
        onSkip={onSkip}
      />

      {hasRoutes && (
        <AssignedRouteList
          routes={assignedRoutes}
          onRemove={handleRemoveRoute}
          onComplete={onComplete}
        />
      )}
    </div>
  );
};
