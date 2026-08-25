'use client';

import { Siren, MapPin, Clock, Eye, CheckCircle2, Shield, Stethoscope, Navigation } from 'lucide-react';
import type { SosAlertItem } from '@/types/sos-alert';

interface SosAlertCardProps {
  alert: SosAlertItem;
  onViewDetails?: (alert: SosAlertItem) => void;
  onAcknowledge?: (id: string) => void;
  onDispatchPolice?: (id: string) => void;
  onDispatchMedical?: (id: string) => void;
  isAcknowledging?: boolean;
  isDispatchingPolice?: boolean;
  isDispatchingMedical?: boolean;
}

export default function SosAlertCard({
  alert,
  onViewDetails,
  onAcknowledge,
  onDispatchPolice,
  onDispatchMedical,
  isAcknowledging = false,
  isDispatchingPolice = false,
  isDispatchingMedical = false,
}: SosAlertCardProps) {
  return (
    <div className="group relative bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-lg hover:shadow-red-100/50 transition-all duration-300 overflow-hidden">
      {/* Left accent bar */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-red-500 via-rose-500 to-red-600 rounded-l-3xl" />

      {/* Urgency glow on hover */}
      <div className="absolute -inset-px rounded-3xl bg-gradient-to-r from-red-500/5 via-transparent to-rose-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div className="relative p-6 pl-7 space-y-5">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center size-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 shadow-md shadow-red-500/25">
              <Siren className="size-5 text-white animate-pulse" />
              <div className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-red-400 border-2 border-white animate-ping" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                SOS Alert: <span className="text-red-600">{alert.alertCode}</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Emergency Response Required</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold bg-red-50 text-red-600 uppercase tracking-wider border border-red-100">
              <span className="size-1.5 rounded-full bg-red-500 animate-pulse" />
              {alert.status}
            </span>
            {alert.isUrgent && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                <Clock className="size-3" />
                Urgent
              </span>
            )}
          </div>
        </div>

        {/* Staff Info + Location Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              {alert.avatarUrl?.trim() ? (
                <img
                  src={alert.avatarUrl}
                  alt={alert.staffName}
                  className="size-12 rounded-2xl object-cover border-2 border-slate-100 shadow-sm"
                />
              ) : (
                <div className="size-12 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-slate-600 border-2 border-slate-100 shadow-sm text-sm">
                  {alert.staffName ? alert.staffName.charAt(0).toUpperCase() : '?'}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 size-5 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                <Siren className="size-2.5 text-white" />
              </div>
            </div>
            <div className="space-y-0.5">
              <h4 className="text-sm font-bold text-slate-900">{alert.staffName}</h4>
              <p className="text-[11px] text-slate-400 font-medium">ID: {alert.staffId}</p>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-0.5">
                <MapPin className="size-3 text-red-400" />
                <span className="max-w-[200px] truncate">{alert.address}</span>
              </div>
            </div>
          </div>

          <div className="text-right flex flex-col items-end gap-1">
            <p className="text-[11px] text-slate-400 font-medium">{alert.timeAgo}</p>
          </div>
        </div>

        {/* Live Location Box */}
        <div className="relative border border-dashed border-red-200 bg-gradient-to-r from-red-50/80 via-rose-50/50 to-red-50/80 rounded-2xl py-4 px-5 overflow-hidden">
          <div className="absolute top-2 right-2">
            <Navigation className="size-3.5 text-red-400/50" />
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="size-1.5 rounded-full bg-red-500 animate-pulse" />
            <p className="text-[11px] font-bold text-red-700 uppercase tracking-wider">Live Location</p>
          </div>
          <p className="text-sm font-semibold text-slate-800">{alert.address}</p>
        </div>

        {/* Actions Toolbar */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onViewDetails?.(alert)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all duration-200"
          >
            <Eye className="size-3.5" />
            View Details
          </button>

          <button
            type="button"
            onClick={() => onAcknowledge?.(alert.id)}
            disabled={isAcknowledging}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 rounded-xl transition-all duration-200 shadow-md shadow-red-500/20 hover:shadow-lg hover:shadow-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="size-3.5" />
            {isAcknowledging ? 'Acknowledging...' : 'Acknowledge'}
          </button>

          <button
            type="button"
            onClick={() => onDispatchPolice?.(alert.id)}
            disabled={isDispatchingPolice}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Shield className="size-3.5" />
            {isDispatchingPolice ? 'Dispatching...' : 'Police'}
          </button>

          <button
            type="button"
            onClick={() => onDispatchMedical?.(alert.id)}
            disabled={isDispatchingMedical}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Stethoscope className="size-3.5" />
            {isDispatchingMedical ? 'Dispatching...' : 'Medical'}
          </button>
        </div>
      </div>
    </div>
  );
}
