'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export type LegacyTripStatus = 'Active' | 'Pending' | 'Completed' | 'Cancelled';

const STATUS_OPTIONS: LegacyTripStatus[] = ['Active', 'Pending', 'Completed', 'Cancelled'];

const STATUS_STYLES: Record<LegacyTripStatus, { bg: string; text: string; ring: string }> = {
  Active:    { bg: 'bg-emerald-500', text: 'text-white', ring: 'ring-emerald-400/30' },
  Pending:   { bg: 'bg-amber-400', text: 'text-slate-900', ring: 'ring-amber-300/30' },
  Completed: { bg: 'bg-blue-500', text: 'text-white', ring: 'ring-blue-400/30' },
  Cancelled: { bg: 'bg-gray-300', text: 'text-gray-700', ring: 'ring-gray-200/30' }
};

interface TripStatusSelectProps {
  status: LegacyTripStatus;
  onStatusChange: (newStatus: LegacyTripStatus) => void;
  isPending?: boolean;
}

export const TripStatusSelect = ({ status, onStatusChange, isPending }: TripStatusSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const style = STATUS_STYLES[status];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shadow-sm transition-all hover:ring-2 ${style.bg} ${style.text} ${style.ring} ${isPending ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}
      >
        {status}
        <ChevronDown className={`size-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[140px] animate-in fade-in slide-in-from-top-1 duration-150">
            {STATUS_OPTIONS.map((s) => {
              const opt = STATUS_STYLES[s];
              const isActive = s === status;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    onStatusChange(s);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-gray-50 ${isActive ? 'bg-gray-50' : ''}`}
                >
                  <span className={`inline-block w-2 h-2 rounded-full ${opt.bg}`} />
                  <span className="text-gray-700">{s}</span>
                  {isActive && (
                    <svg className="size-3 ml-auto text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
