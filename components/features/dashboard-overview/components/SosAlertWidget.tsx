'use client';

import { useRouter } from 'next/navigation';
import { Siren, ArrowRight } from 'lucide-react';
import { useSosAlerts } from '@/hooks/queries/useSosAlerts';

export function SosAlertWidget() {
  const router = useRouter();
  const { data: alerts = [], isLoading } = useSosAlerts();

  if (isLoading) {
    return (
      <div className="relative overflow-hidden bg-white border border-slate-100 rounded-3xl p-6 shadow-sm animate-pulse">
        <div className="flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-slate-100" />
          <div className="space-y-2">
            <div className="h-5 w-24 bg-slate-100 rounded-lg" />
            <div className="h-3 w-40 bg-slate-50 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (alerts.length === 0) return null;

  return (
    <button
      type="button"
      onClick={() => router.push('/sos-center')}
      className="group relative w-full text-left overflow-hidden bg-white border border-red-100 rounded-3xl shadow-sm hover:shadow-xl hover:shadow-red-100/60 transition-all duration-300 cursor-pointer"
    >
      {/* Top accent bar */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 via-rose-500 to-red-600">
        <div className="absolute inset-0 bg-gradient-to-r from-red-400/0 via-white/40 to-red-400/0 animate-shimmer bg-[length:200%_100%]" />
      </div>

      {/* Background glow */}
      <div className="absolute -top-24 -right-24 size-48 rounded-full bg-red-500/5 blur-3xl group-hover:bg-red-500/10 transition-colors duration-500" />

      <div className="relative flex items-center justify-between p-6">
        <div className="flex items-center gap-4">
          <div className="relative flex items-center justify-center size-12 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 shadow-lg shadow-red-500/25">
            <Siren className="size-6 text-white animate-pulse" />
            <div className="absolute -top-1 -right-1 flex items-center justify-center size-5 rounded-full bg-red-400 border-2 border-white">
              <span className="text-[9px] font-bold text-white leading-none">{alerts.length}</span>
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-red-700 transition-colors">
              Urgent SOS Alerts
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              {alerts.length} {alerts.length === 1 ? 'active alert' : 'active alerts'} requiring immediate response
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-red-50 group-hover:bg-red-100 rounded-full px-4 py-2 border border-red-100 transition-colors">
          <span className="text-xs font-bold text-red-600 uppercase tracking-wider">View</span>
          <ArrowRight className="size-4 text-red-500 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </button>
  );
}
