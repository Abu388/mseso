'use client';

import { SafeRouteSegment } from './types';
import { RouteCard } from './RouteCard';

interface AssignedRouteListProps {
  routes: SafeRouteSegment[];
  onRemove: (batchId: string) => void;
  onComplete: (routes: SafeRouteSegment[]) => void;
}

export const AssignedRouteList = ({ routes, onRemove, onComplete }: AssignedRouteListProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider px-2">Assigned Safe Routes</h3>

      <div className="space-y-3">
        {routes.map((route) => (
          <RouteCard key={route.batch_id} route={route} onRemove={onRemove} />
        ))}
      </div>

      {/* Final Submit Button for the whole flow */}
      <div className="pt-4 flex justify-end">
        <button
          type="button"
          onClick={() => onComplete(routes)}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all text-sm flex items-center gap-2"
        >
          Complete Route Assignment
        </button>
      </div>
    </div>
  );
};
