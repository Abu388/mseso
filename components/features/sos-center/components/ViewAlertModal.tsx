'use client';

import { X, User, MapPin, Clock, Tag, Siren, Copy, Check, Phone, Shield, Stethoscope, Navigation, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import type { SosAlertItem } from '@/types/sos-alert';

interface ViewAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  alert: SosAlertItem | null;
  onAcknowledge?: (id: string) => void;
  onDispatchPolice?: (id: string) => void;
  onDispatchMedical?: (id: string) => void;
}

export const ViewAlertModal = ({
  isOpen,
  onClose,
  alert,
  onAcknowledge,
  onDispatchPolice,
  onDispatchMedical,
}: ViewAlertModalProps) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !alert) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(alert.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleOpenInMaps = () => {
    const query = encodeURIComponent(alert.address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 pt-16 sm:pt-4">
      <div
        className="relative bg-white rounded-3xl w-full max-w-lg max-h-[85vh] shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-fade-in-up"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-5 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-rose-600 to-red-700" />
          <div className="absolute inset-0 opacity-20">
            <div className="absolute -top-6 -right-6 size-24 rounded-full bg-white/20 blur-xl" />
            <div className="absolute -bottom-8 -left-8 size-32 rounded-full bg-white/10 blur-2xl" />
          </div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-11 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-lg">
                <Siren className="size-5 text-white animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">SOS Alert Details</h2>
                <p className="text-sm text-red-100 mt-0.5">Viewing {alert.alertCode}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-white/70 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3 text-sm overflow-y-auto flex-1 min-h-0">

          {/* Status + Priority Row */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100 uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-red-500 animate-pulse" />
              {alert.status}
            </span>
            {alert.isUrgent && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-wider">
                <AlertTriangle className="size-3" />
                Urgent
              </span>
            )}
          </div>

          {/* ID Row */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-500 flex items-center gap-2 text-sm font-medium">
              <Tag className="size-4 text-purple-500" /> Alert ID
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm">{alert.id}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                title="Copy ID"
              >
                {copied ? <Check className="size-3.5 text-green-500" /> : <Copy className="size-3.5" />}
              </button>
            </div>
          </div>

          {/* Staff Info */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-500 flex items-center gap-1.5 text-xs font-medium mb-2.5">
              <User className="size-3.5 text-blue-500" /> Staff Information
            </span>
            <div className="flex items-center gap-3">
              <div className="relative">
                {alert.avatarUrl?.trim() ? (
                  <img
                    src={alert.avatarUrl}
                    alt={alert.staffName}
                    className="size-11 rounded-2xl object-cover border-2 border-white shadow-md"
                  />
                ) : (
                  <div className="size-11 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-slate-600 border-2 border-white shadow-md text-sm">
                    {alert.staffName ? alert.staffName.charAt(0).toUpperCase() : '?'}
                  </div>
                )}
                <div className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                  <Siren className="size-2 text-white" />
                </div>
              </div>
              <div className="space-y-0.5">
                <p className="text-slate-900 font-bold text-sm">{alert.staffName}</p>
                <p className="text-slate-500 text-xs font-medium">Staff ID: {alert.staffId}</p>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="p-3.5 bg-gradient-to-r from-red-50/80 to-rose-50/50 rounded-2xl border border-red-100">
            <span className="text-slate-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <MapPin className="size-3.5 text-red-500" /> Location
            </span>
            <p className="text-slate-900 font-semibold text-sm flex items-center gap-2">
              <Navigation className="size-3.5 text-red-400" />
              {alert.address}
            </p>
            <button
              type="button"
              onClick={handleOpenInMaps}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-white hover:bg-indigo-50 rounded-lg px-3 py-1.5 transition-colors border border-indigo-100"
            >
              <MapPin className="size-3" />
              Open in Google Maps
            </button>
          </div>

          {/* Time + Priority Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5 text-xs font-medium mb-1">
                <Clock className="size-3.5 text-indigo-500" /> Reported
              </span>
              <p className="text-slate-900 font-bold text-sm">{alert.timeAgo}</p>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5 text-xs font-medium mb-1">
                <Phone className="size-3.5 text-amber-500" /> Priority
              </span>
              <p className="text-slate-900 font-bold text-sm">
                {alert.isUrgent ? 'Critical' : 'Standard'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5 pt-3">
            <button
              type="button"
              onClick={() => {
                onAcknowledge?.(alert.id);
                onClose();
              }}
              className="flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold text-white bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 rounded-xl transition-all duration-200 shadow-md shadow-red-500/20 hover:shadow-lg hover:shadow-red-500/30"
            >
              <Check className="size-3.5" />
              Acknowledge
            </button>
            <button
              type="button"
              onClick={() => {
                onDispatchPolice?.(alert.id);
                onClose();
              }}
              className="flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all duration-200"
            >
              <Shield className="size-3.5" />
              Police
            </button>
            <button
              type="button"
              onClick={() => {
                onDispatchMedical?.(alert.id);
                onClose();
              }}
              className="flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all duration-200"
            >
              <Stethoscope className="size-3.5" />
              Medical
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
