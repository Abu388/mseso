'use client';

import { cn } from '@/lib/utils';
import { STATUS_META } from './constants';
import { RouteStatus } from './types';

interface RouteStatusBadgeProps {
  status: RouteStatus;
}

export const RouteStatusBadge = ({ status }: RouteStatusBadgeProps) => {
  return (
    <span className={cn('px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider', STATUS_META[status].badge)}>
      {status}
    </span>
  );
};
