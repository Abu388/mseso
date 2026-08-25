import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';
import { X, Eye, User, MapPin, Clock, Tag, AlertTriangle, Activity, FileText, Calendar, Copy, Check } from 'lucide-react';
import { Incident, IncidentStatus, IncidentSeverity } from '@/types/incident';
import { SeverityBadge } from './SeverityBadge';
import { StatusSelect } from './StatusSelect';

interface ViewIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: Incident | null;
  onStatusChange?: (id: string, newStatus: IncidentStatus) => void;
  statusUpdatingId?: string | null;
}

export const ViewIncidentModal = ({ isOpen, onClose, incident, onStatusChange, statusUpdatingId }: ViewIncidentModalProps) => {
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !incident || !mounted) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(incident.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto">
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[min(640px,calc(100vh-5rem))] my-auto shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-emerald-50 via-white to-teal-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-600 shadow-lg shadow-emerald-600/25">
                <Eye className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Incident Details</h2>
                <p className="text-sm text-gray-500 mt-0.5">Viewing {incident.id}</p>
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
        <div className="p-6 space-y-5 text-sm overflow-y-auto flex-1 min-h-0">

          {/* ID Row */}
          <div className="flex items-center justify-between p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-2 text-sm font-medium">
              <Tag className="size-4 text-purple-500" /> Incident ID
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 text-sm">{incident.id}</span>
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

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <Calendar className="size-3.5 text-blue-500" /> Date
              </span>
              <p className="text-gray-900 font-semibold text-sm">{incident.date}</p>
            </div>
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <Clock className="size-3.5 text-indigo-500" /> Time
              </span>
              <p className="text-gray-900 font-semibold text-sm">{incident.time}</p>
            </div>
          </div>

          {/* Status & Severity */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <Activity className="size-3.5 text-blue-500" /> Status
              </span>
              {onStatusChange ? (
                <StatusSelect
                  status={incident.status as IncidentStatus}
                  onStatusChange={(newStatus) => onStatusChange(incident.id, newStatus)}
                  isPending={statusUpdatingId === incident.id}
                />
              ) : (
                <StatusSelect
                  status={incident.status as IncidentStatus}
                  onStatusChange={() => {}}
                />
              )}
            </div>
            <div className="p-3 bg-gray-50/80 rounded-xl">
              <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
                <AlertTriangle className="size-3.5 text-amber-500" /> Severity
              </span>
              <SeverityBadge severity={incident.severity as IncidentSeverity} />
            </div>
          </div>

          {/* Type */}
          <div className="p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <FileText className="size-3.5 text-indigo-500" /> Type
            </span>
            <p className="text-gray-900 font-semibold text-sm">{incident.type}</p>
          </div>

          {/* Location */}
          <div className="p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <MapPin className="size-3.5 text-red-500" /> Location
            </span>
            <p className="text-gray-900 font-semibold text-sm">{incident.location}</p>
          </div>

          {/* Assigned To */}
          <div className="p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <User className="size-3.5 text-gray-600" /> Assigned To
            </span>
            {incident.assignedTo ? (
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">
                  {incident.assignedTo.split(' ').map(n => n[0]).join('')}
                </div>
                <span className="text-gray-900 font-semibold text-sm">{incident.assignedTo}</span>
              </div>
            ) : (
              <span className="italic text-gray-400 text-sm">Unassigned</span>
            )}
          </div>

          {/* Description */}
          <div className="p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mb-2">
              <FileText className="size-3.5 text-indigo-500" /> Description
            </span>
            <p className="text-gray-700 text-sm leading-relaxed">
              {incident.description}
            </p>
          </div>

          {/* Last Updated */}
          <div className="flex items-center justify-between p-3 bg-gray-50/80 rounded-xl">
            <span className="text-gray-500 text-sm font-medium">Last Updated</span>
            <span className="text-gray-600 text-sm">{incident.lastUpdate}</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
