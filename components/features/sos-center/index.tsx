'use client';

import { useState, useCallback } from 'react';
import { Loader2, Siren, ShieldAlert, Activity, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { useSosAlerts, useSosStats } from '@/hooks/queries/useSosAlerts';
import { useAcknowledgeSos } from '@/hooks/mutations/useAcknowledgeSos';
import { useDispatchPolice, useDispatchMedical } from '@/hooks/mutations/useDispatchSos';
import type { SosAlertItem } from '@/types/sos-alert';
import SosAlertCard from './components/SosAlertCard';
import SosSidebar from './components/SosSidebar';
import { ViewAlertModal } from './components/ViewAlertModal';

export default function SosCenterView() {
  const { data: alerts = [], isLoading } = useSosAlerts();
  const { data: stats } = useSosStats();
  const [selectedAlert, setSelectedAlert] = useState<SosAlertItem | null>(null);
  const [pendingActions, setPendingActions] = useState<Set<string>>(new Set());

  const startPending = useCallback((key: string) => {
    setPendingActions((prev) => new Set(prev).add(key));
  }, []);

  const stopPending = useCallback((key: string) => {
    setPendingActions((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const acknowledgeMutation = useAcknowledgeSos(() => {
    toast.success('Alert acknowledged successfully');
  });
  const dispatchPoliceMutation = useDispatchPolice(() => {
    toast.success('Police unit dispatched');
  });
  const dispatchMedicalMutation = useDispatchMedical(() => {
    toast.success('Medical unit dispatched');
  });

  const handleAcknowledge = (id: string) => {
    const key = `${id}-acknowledge`;
    startPending(key);
    acknowledgeMutation.mutate(id, {
      onSettled: () => stopPending(key),
    });
  };

  const handleDispatchPolice = (id: string) => {
    const key = `${id}-police`;
    startPending(key);
    dispatchPoliceMutation.mutate(id, {
      onSettled: () => stopPending(key),
    });
  };

  const handleDispatchMedical = (id: string) => {
    const key = `${id}-medical`;
    startPending(key);
    dispatchMedicalMutation.mutate(id, {
      onSettled: () => stopPending(key),
    });
  };

  const handleViewDetails = (alert: SosAlertItem) => {
    setSelectedAlert(alert);
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-red-400/20 size-16" />
          <div className="relative flex items-center justify-center size-16 rounded-full bg-gradient-to-br from-red-500 to-rose-600 shadow-lg shadow-red-500/30">
            <Loader2 className="animate-spin size-7 text-white" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-slate-700">Loading SOS Alerts</p>
          <p className="text-xs text-slate-400 mt-1">Scanning for active emergencies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 via-rose-600 to-red-700 p-6 sm:p-8 shadow-xl shadow-red-600/20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-8 -right-8 size-40 rounded-full bg-white/20 blur-2xl" />
          <div className="absolute -bottom-12 -left-12 size-48 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-64 rounded-full bg-white/5 blur-3xl" />
        </div>

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-11 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20">
                <ShieldAlert className="size-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">SOS Emergency Center</h1>
                <p className="text-red-100 text-sm mt-0.5">Real-time staff safety monitoring and dispatch</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {alerts.length > 0 && (
              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/20">
                <div className="relative">
                  <Siren className="size-5 text-white animate-siren-spin" />
                  <div className="absolute inset-0 animate-ping rounded-full bg-white/30 size-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white leading-none">{alerts.length}</p>
                  <p className="text-[10px] font-medium text-red-100 uppercase tracking-wider">Active</p>
                </div>
              </div>
            )}

            {stats && (
              <div className="hidden sm:flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/20">
                <Activity className="size-5 text-emerald-300" />
                <div>
                  <p className="text-2xl font-bold text-white leading-none">{stats.avgResponseMin}<span className="text-sm font-medium text-red-100">m</span></p>
                  <p className="text-[10px] font-medium text-red-100 uppercase tracking-wider">Avg Response</p>
                </div>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/20">
              <Zap className="size-5 text-amber-300" />
              <div>
                <p className="text-sm font-bold text-white leading-none">Live</p>
                <p className="text-[10px] font-medium text-red-100 uppercase tracking-wider">Status</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Feed Column (8/12) */}
        <div className="lg:col-span-8 space-y-4">
          {alerts.length > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-red-500 animate-pulse" />
                <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Live Alert Feed</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'} requiring attention
              </span>
            </div>
          )}

          <div className="stagger-children space-y-5">
            {alerts.map((alert) => (
              <SosAlertCard
                key={alert.id}
                alert={alert}
                onViewDetails={handleViewDetails}
                onAcknowledge={handleAcknowledge}
                onDispatchPolice={handleDispatchPolice}
                onDispatchMedical={handleDispatchMedical}
                isAcknowledging={pendingActions.has(`${alert.id}-acknowledge`)}
                isDispatchingPolice={pendingActions.has(`${alert.id}-police`)}
                isDispatchingMedical={pendingActions.has(`${alert.id}-medical`)}
              />
            ))}
          </div>

          {alerts.length === 0 && (
            <div className="relative overflow-hidden bg-white border border-slate-100 rounded-3xl p-12 shadow-sm text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/30" />
              <div className="relative space-y-4">
                <div className="flex items-center justify-center size-16 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 mx-auto shadow-inner">
                  <svg className="size-8 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">All Clear</p>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                    No active SOS alerts. All staff members are safe and accounted for.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 bg-emerald-50 rounded-full px-4 py-2 border border-emerald-100">
                  <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-emerald-700">System Monitoring Active</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Column (4/12) */}
        <div className="lg:col-span-4">
          <SosSidebar />
        </div>
      </div>

      {/* View Details Modal */}
      <ViewAlertModal
        isOpen={selectedAlert !== null}
        onClose={() => setSelectedAlert(null)}
        alert={selectedAlert}
        onAcknowledge={handleAcknowledge}
        onDispatchPolice={handleDispatchPolice}
        onDispatchMedical={handleDispatchMedical}
      />
    </div>
  );
}
