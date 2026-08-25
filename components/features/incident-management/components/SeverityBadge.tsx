'use client';

import { IncidentSeverity } from '@/types/incident';

interface SeverityBadgeProps {
  severity: IncidentSeverity;
}

export const SeverityBadge = ({ severity }: SeverityBadgeProps) => {
  const getStyle = () => {
    switch (severity) {
      case 'Critical':
        return 'bg-red-500 text-white';
      case 'Major':
        return 'bg-amber-400 text-slate-900';
      case 'Minor':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-400 text-white';
    }
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${getStyle()}`}>
      {severity}
    </span>
  );
};
