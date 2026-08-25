'use client';

import { ShieldCheck } from 'lucide-react';

export const SafeRouteHeader = () => {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/25">
          <ShieldCheck className="size-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Safe Route Planning Center</h2>
          <p className="text-sm text-gray-500">Plan and manage safe travel segments for this trip.</p>
        </div>
      </div>
    </div>
  );
};
