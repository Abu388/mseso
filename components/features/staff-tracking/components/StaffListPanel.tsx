'use client';

import { useState } from 'react';
import { Search, Users, AlertCircle, RefreshCw } from 'lucide-react';
import { StaffMember, StaffStatus } from '@/types/staff-tracking';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<StaffStatus, { badge: string; dot: string }> = {
  Online: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  'On Trip': { badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  Offline: { badge: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
};

const AVATAR_COLORS = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500'];

interface StaffListPanelProps {
  staff: StaffMember[];
  selectedStaffId: string;
  onSelectStaff: (id: string) => void;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

export const StaffListPanel = ({ staff, selectedStaffId, onSelectStaff, isLoading, error, onRetry }: StaffListPanelProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = staff.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onlineCount = staff.filter((s) => s.status === 'Online').length;
  const onTripCount = staff.filter((s) => s.status === 'On Trip').length;
  const offlineCount = staff.filter((s) => s.status === 'Offline').length;

  if (error) {
    return (
      <div className="bg-white border border-red-100 rounded-2xl shadow-sm overflow-hidden h-fit">
        <div className="px-5 pt-5 pb-3 border-b border-red-100 bg-red-50/50">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 text-red-500" />
            <h3 className="text-sm font-bold text-red-700">Failed to load staff</h3>
          </div>
        </div>
        <div className="p-6 text-center">
          <p className="text-xs text-red-500 mb-3">{error.message || 'Unable to fetch staff data'}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 transition-colors"
            >
              <RefreshCw className="size-3" />
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="px-5 pt-5 pb-3 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 bg-gray-200 rounded-md animate-pulse" />
            <div className="flex gap-1">
              <div className="h-4 w-6 bg-gray-200 rounded-full animate-pulse" />
              <div className="h-4 w-6 bg-gray-200 rounded-full animate-pulse" />
              <div className="h-4 w-6 bg-gray-200 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
        <div className="p-3 space-y-2">
          <div className="h-9 bg-gray-100 rounded-xl animate-pulse" />
          <div className="space-y-2 pt-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-xl">
                <div className="size-9 rounded-full bg-gray-200 animate-pulse" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-24 bg-gray-200 rounded-md animate-pulse" />
                  <div className="h-2.5 w-16 bg-gray-100 rounded-md animate-pulse" />
                </div>
                <div className="h-5 w-14 bg-gray-200 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 pt-5 pb-3 border-b border-gray-100 bg-linear-to-r from-gray-50/80 to-slate-50/50">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Live Staff List</h3>
          <div className="flex items-center gap-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
              <span className="size-1.5 rounded-full bg-emerald-500" />{onlineCount}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
              <span className="size-1.5 rounded-full bg-amber-500" />{onTripCount}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
              <span className="size-1.5 rounded-full bg-red-500" />{offlineCount}
            </span>
          </div>
        </div>
      </div>

      <div className="p-3 space-y-2">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff..."
            className="w-full bg-slate-50 border border-gray-100 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 transition-all"
          />
          <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="space-y-1 max-h-150 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center">
              <Users className="size-5 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-400">
                {searchQuery ? 'No staff match your search' : 'No staff members found'}
              </p>
            </div>
          ) : (
            filtered.map((s, idx) => {
              const isSelected = s.id === selectedStaffId;
              const style = STATUS_STYLES[s.status];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectStaff(s.id)}
                  className={cn(
                    'w-full p-2.5 rounded-xl flex items-center justify-between transition-all text-left',
                    isSelected
                      ? 'bg-blue-50/60 ring-1 ring-inset ring-blue-200'
                      : 'hover:bg-slate-50'
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={cn('size-9 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 shadow-sm', AVATAR_COLORS[idx % AVATAR_COLORS.length])}>
                      {s.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{s.name}</p>
                      <p className="text-[10px] text-slate-400">{s.lastUpdate}</p>
                    </div>
                  </div>
                  <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ring-1 ring-inset shrink-0 ml-2', style.badge)}>
                    <span className={cn('size-1.5 rounded-full', style.dot)} />
                    {s.status}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
