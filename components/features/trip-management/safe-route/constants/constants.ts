import { AlertOctagon, AlertTriangle, Check, type LucideIcon } from 'lucide-react';
import { RouteFormData, RouteStatus } from '../types';

export const INITIAL_FORM_STATE: RouteFormData = {
  start: null,
  end: null,
  status_color: 'YELLOW',
  worker_ids: [],
  plannedRoute: null,
  planning: false,
  routeError: null,
};

export interface StatusMeta {
  label: string;
  border: string;
  text: string;
  badge: string;
  selectClass: string;
  Icon: LucideIcon;
}

export const STATUS_META: Record<RouteStatus, StatusMeta> = {
  GREEN: {
    label: 'Green (Safe)',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    badge: 'bg-emerald-100 text-emerald-700',
    selectClass: 'border-emerald-200 text-emerald-700 focus:ring-emerald-500/20 focus:border-emerald-500',
    Icon: Check,
  },
  YELLOW: {
    label: 'Yellow (Caution)',
    border: 'border-amber-200',
    text: 'text-amber-700',
    badge: 'bg-amber-100 text-amber-700',
    selectClass: 'border-amber-200 text-amber-700 focus:ring-amber-500/20 focus:border-amber-500',
    Icon: AlertTriangle,
  },
  RED: {
    label: 'Red (Danger)',
    border: 'border-red-200',
    text: 'text-red-700',
    badge: 'bg-red-100 text-red-700',
    selectClass: 'border-red-200 text-red-700 focus:ring-red-500/20 focus:border-red-500',
    Icon: AlertOctagon,
  },
};

export const STATUS_OPTIONS: RouteStatus[] = ['GREEN', 'YELLOW', 'RED'];
