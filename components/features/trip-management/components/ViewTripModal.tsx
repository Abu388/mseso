'use client';

import { useState } from 'react';
import {
  X,
  Eye,
  User,
  MapPin,
  Tag,
  Calendar,
  Copy,
  Check,
  Shield,
  FileText
} from 'lucide-react';
import { Trip, RiskLevel } from '@/types/trip';
import { cn } from '@/lib/utils';

const RISK_STYLES: Record<RiskLevel, string> = {
  LOW: 'bg-blue-50 text-blue-700 ring-blue-200',
  MEDIUM: 'bg-amber-50 text-amber-700 ring-amber-200',
  HIGH: 'bg-red-50 text-red-700 ring-red-200',
  CRITICAL: 'bg-red-100 text-red-800 ring-red-300'
};

const RISK_LABELS: Record<RiskLevel, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical'
};

interface ViewTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip | null;
}

export const ViewTripModal = ({ isOpen, onClose, trip }: ViewTripModalProps) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !trip) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(trip.id.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 pt-16 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-blue-50 via-white to-indigo-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-blue-600 shadow-lg shadow-blue-600/25">
                <Eye className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Trip Details</h2>
                <p className="text-sm text-gray-500 mt-0.5">Viewing #{trip.id}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-white/80 transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6" />

        {/* Content */}
        <div className="p-6 space-y-4 text-sm overflow-y-auto flex-1 min-h-0">
          {/* ID Row */}
          <div className="flex items-center justify-between p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-2 text-sm font-medium">
              <Tag className="size-4 text-purple-500" /> Trip ID
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 text-sm">#{trip.id}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-1 text-gray-400 hover:text-blue-600 rounded-md hover:bg-white transition-colors"
                title="Copy ID"
              >
                {copied ? <Check className="size-3.5 text-green-500" /> : <Copy className="size-3.5" />}
              </button>
            </div>
          </div>

          {/* Title & Risk */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <FileText className="size-3.5 text-indigo-500" /> Title
              </span>
              <p className="text-gray-900 font-semibold text-sm">{trip.title}</p>
            </div>
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <Shield className="size-3.5 text-amber-500" /> Risk Level
              </span>
              <span className={cn(
                'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ring-1 ring-inset',
                RISK_STYLES[trip.risk_level]
              )}>
                {RISK_LABELS[trip.risk_level] ?? trip.risk_level}
              </span>
            </div>
          </div>

          {/* Route */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <MapPin className="size-3.5 text-emerald-500" /> Start Location
              </span>
              <p className="text-gray-900 font-semibold text-sm">{trip.start_label}</p>
            </div>
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <MapPin className="size-3.5 text-red-500" /> End Location
              </span>
              <p className="text-gray-900 font-semibold text-sm">{trip.end_label}</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <Calendar className="size-3.5 text-blue-500" /> Start Date
              </span>
              <p className="text-gray-900 font-semibold text-sm">{trip.start_date}</p>
            </div>
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <Calendar className="size-3.5 text-indigo-500" /> End Date
              </span>
              <p className="text-gray-900 font-semibold text-sm">{trip.end_date}</p>
            </div>
          </div>

          {/* Description */}
          {trip.description && (
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <FileText className="size-3.5 text-indigo-500" /> Description
              </span>
              <p className="text-gray-700 text-sm leading-relaxed">{trip.description}</p>
            </div>
          )}

          {/* Assigned Workers */}
          <div className="p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-2">
              <User className="size-3.5 text-gray-600" /> Assigned Workers ({trip.worker_ids?.length || 0})
            </span>
            <div className="flex flex-wrap gap-2">
              {trip.worker_ids && trip.worker_ids.length > 0 ? (
                trip.worker_ids.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-slate-700 shadow-xs"
                  >
                    <User className="size-3.5 text-blue-500" />
                    Worker #{id}
                  </span>
                ))
              ) : (
                <p className="text-xs text-gray-400">No workers assigned</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
