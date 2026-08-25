'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Loader2, Plus, AlertTriangle, CircleAlert, Shield, Radio } from 'lucide-react';
import { useAlertsLog } from '@/hooks/queries/useAlertsLog';
import { AlertsLogTable } from './components/AlertsLogTable';
import { AlertPriorityChart } from './components/AlertPriorityChart';

export default function AlertControlCenterView() {
  const { data: alerts, isLoading } = useAlertsLog();

  const stats = useMemo(() => {
    const all = alerts ?? [];
    return {
      total: all.length,
      critical: all.filter((a) => a.priority === 'Critical').length,
      major: all.filter((a) => a.priority === 'Major').length,
      minor: all.filter((a) => a.priority === 'Minor').length,
      average: all.filter((a) => a.priority === 'Average').length,
    };
  }, [alerts]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-gray-400 gap-3">
        <div className="relative">
          <Loader2 className="animate-spin size-8 text-red-600" />
          <div className="absolute inset-0 animate-ping rounded-full bg-red-400/20 size-8" />
        </div>
        <p className="text-sm font-medium">Loading Alert Control Center...</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-slate-50/50 min-h-screen space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2.5 py-1 rounded-md">
            ALERT CONTROL CENTER
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Alert Control Center</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage, monitor, and broadcast alerts to field staff in real time.
          </p>
        </div>
        <Link
          href="/alert-control-center/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg hover:shadow-red-500/30 transition-all shrink-0"
        >
          <Plus className="size-4 stroke-[2.5]" />
          Create Alert
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-red-50">
              <AlertTriangle className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{stats.total}</p>
              <p className="text-[11px] font-medium text-slate-400">Total Alerts</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-red-50">
              <CircleAlert className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-red-600">{stats.critical}</p>
              <p className="text-[11px] font-medium text-slate-400">Critical</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-amber-50">
              <Shield className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-amber-600">{stats.major}</p>
              <p className="text-[11px] font-medium text-slate-400">Major</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-50">
              <Radio className="size-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-emerald-600">{stats.minor}</p>
              <p className="text-[11px] font-medium text-slate-400">Minor</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-xl bg-sky-50">
              <Radio className="size-5 text-sky-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-sky-600">{stats.average}</p>
              <p className="text-[11px] font-medium text-slate-400">Average</p>
            </div>
          </div>
        </div>
      </div>

      {/* Priority Bar Chart */}
      <AlertPriorityChart />

      {/* Alerts Log Table */}
      <AlertsLogTable />
    </div>
  );
}
