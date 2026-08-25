'use client';

import { IncidentStatus } from '@/types/incident';

interface StatusBadgeProps {
  status: IncidentStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-medium bg-gray-50 border border-gray-200 text-gray-800">
      {status}
    </span>
  );
};
