'use client';

import { X, Eye, MapPin, Building2, Shield, Smartphone, Calendar } from 'lucide-react';
import type { PendingUserApproval } from '@/types/user-approval';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  user: PendingUserApproval | null;
}

export default function ViewUserModal({ isOpen, onClose, user }: Props) {
  if (!isOpen || !user) return null;

  const fields = [
    { icon: Shield, label: 'Department', value: user.department },
    { icon: Smartphone, label: 'Device Type', value: user.deviceType },
    { icon: Calendar, label: 'Registered', value: user.registrationDate },
    {
      icon: MapPin,
      label: 'Location',
      value: user.primaryLocation || 'Unassigned',
    },
    {
      icon: Building2,
      label: 'Email Type',
      value: user.isCompanyEmail ? 'Company Email' : 'External Email',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 pt-16 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-emerald-50 via-white to-teal-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-600 shadow-lg shadow-emerald-600/25">
                <Eye className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  User Details
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Approval request information
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-white/80 transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
        <div className="h-px bg-linear-to-r from-transparent via-slate-200 to-transparent mx-6" />
        <div className="p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-slate-100 flex items-center justify-center text-xl font-bold text-slate-600">
              {user.fullName.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {user.fullName}
              </h3>
              <p className="text-sm text-slate-500">{user.email}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/50">
                {user.status}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            {fields.map((field) => {
              const Icon = field.icon;
              return (
                <div
                  key={field.label}
                  className="flex items-center gap-3 p-3 bg-slate-50/80 rounded-xl"
                >
                  <Icon className="size-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {field.label}
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {field.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
