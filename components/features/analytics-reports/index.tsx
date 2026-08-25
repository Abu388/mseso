'use client';

import dynamic from 'next/dynamic';
import { PieChart } from 'lucide-react';

const ActiveAlertsByPriorityChart = dynamic(
  () => import('./components/ActiveAlertsByPriorityChart'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] items-center justify-center gap-2 rounded-3xl border border-slate-100 bg-white p-6 shadow-xs text-slate-400">
        <div className="size-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
        <span className="text-xs font-medium">Loading analytics...</span>
      </div>
    ),
  }
);

export default function AnalyticsReportsView() {
  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50">
          <PieChart className="h-6 w-6 text-indigo-500" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Analytics & Reports
          </h2>
          <p className="mt-1 text-sm text-slate-500 leading-relaxed">
            Data-driven insights, custom reports, and performance analytics.
          </p>
        </div>
      </div>

      <ActiveAlertsByPriorityChart />
    </div>
  );
}
