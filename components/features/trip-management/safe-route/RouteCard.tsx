'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_META } from './constants';
import { SafeRouteSegment } from './types';
import { RouteStatusBadge } from './RouteStatusBadge';
import { useDeleteRoute } from '@/hooks/mutations/useDeleteRoute';

interface RouteCardProps {
  route: SafeRouteSegment;
  onRemove: (batchId: string) => void;
}

export const RouteCard = ({ route, onRemove }: RouteCardProps) => {
  const meta = STATUS_META[route.status_color];
  const Icon = meta.Icon;
  const deleteRoute = useDeleteRoute();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = () => {
    setDeleting(true);
    setDeleteError(null);
    deleteRoute.mutate(route.batch_id, {
      // Only remove the card once the server actually confirmed the delete —
      // never optimistically.
      onSuccess: () => {
        onRemove(route.batch_id);
      },
      onError: (error: Error) => {
        setDeleting(false);
        setDeleteError(`Failed to delete: ${error.message}. Try again.`);
      },
    });
  };

  return (
    <div className={cn('border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all bg-white shadow-sm hover:shadow-md', meta.border)}>
      <div className="space-y-1.5 flex-1">
        <div className={cn('flex items-center gap-2 font-bold text-base', meta.text)}>
          <Icon className="size-4" />
          {route.start_label} <span className="text-slate-400 mx-1">→</span> {route.end_label}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span>{route.distance_km} km</span>
          <span>•</span>
          <span>{route.duration_minutes} min</span>
          <span>•</span>
          <span>
            {route.worker_ids.length} worker{route.worker_ids.length === 1 ? '' : 's'}
          </span>
        </div>

        {deleteError && <p className="text-[11px] text-red-600">{deleteError}</p>}
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3">
        <RouteStatusBadge status={route.status_color} />

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
          title="Remove Route"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
};
