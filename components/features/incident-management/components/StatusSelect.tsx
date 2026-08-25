'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { IncidentStatus } from '@/types/incident';

const STATUS_OPTIONS: IncidentStatus[] = ['Investigating', 'Open', 'Fixing', 'Resolved', 'Closed'];

const STATUS_STYLES: Record<IncidentStatus, { bg: string; text: string; ring: string }> = {
  Investigating: { bg: 'bg-blue-500', text: 'text-white', ring: 'ring-blue-400/30' },
  Open:          { bg: 'bg-gray-500', text: 'text-white', ring: 'ring-gray-400/30' },
  Fixing:        { bg: 'bg-amber-400', text: 'text-slate-900', ring: 'ring-amber-300/30' },
  Resolved:      { bg: 'bg-green-500', text: 'text-white', ring: 'ring-green-400/30' },
  Closed:        { bg: 'bg-gray-300', text: 'text-gray-700', ring: 'ring-gray-200/30' },
};

interface StatusSelectProps {
  status: IncidentStatus;
  onStatusChange: (newStatus: IncidentStatus) => void;
  isPending?: boolean;
}

export const StatusSelect = ({ status, onStatusChange, isPending }: StatusSelectProps) => {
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
          <div className="absolute left-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-35 animate-in fade-in slide-in-from-top-1 duration-150">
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
