'use client';

import { useEmergencyFacilities, useSosStats } from '@/hooks/queries/useSosAlerts';
import { Building2, Car, ChevronRight, Activity, ExternalLink, MapPinned, Clock, Wifi } from 'lucide-react';

export default function SosSidebar() {
  const { data: facilities = [] } = useEmergencyFacilities();
  const { data: stats } = useSosStats();

  const handleGetDirections = (facilityName: string) => {
    const query = encodeURIComponent(facilityName);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="space-y-5">
      {/* SOS Statistics */}
      <div className="relative overflow-hidden bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50/80 via-white to-indigo-50/30" />
        <div className="relative space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md shadow-indigo-500/20">
              <Activity className="size-4 text-white" />
            </div>
            SOS Statistics
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {/* Active Alerts Count */}
            <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md shadow-red-500/20">
              <div className="absolute -top-3 -right-3 size-12 rounded-full bg-white/10 blur-xl" />
              <div className="relative">
                <p className="text-3xl font-bold leading-none">
                  {stats?.activeAlertsCount ?? 0}
                </p>
                <p className="text-[10px] font-semibold text-red-100 mt-1 uppercase tracking-wider">Active Alerts</p>
              </div>
            </div>

            {/* Avg Response Time */}
            <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20">
              <div className="absolute -top-3 -right-3 size-12 rounded-full bg-white/10 blur-xl" />
              <div className="relative">
                <div className="flex items-baseline gap-0.5">
                  <p className="text-3xl font-bold leading-none">{stats?.avgResponseMin ?? 0}</p>
                  <p className="text-xs font-semibold text-emerald-100">min</p>
                </div>
                <p className="text-[10px] font-semibold text-emerald-100 mt-1 uppercase tracking-wider">Avg Response</p>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100/80 border border-slate-200/60 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Wifi className="size-4 text-emerald-500" />
                  <div className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700">System Status</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{stats?.systemStatus ?? 'All Systems Operational'}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-50 rounded-full px-2.5 py-1 border border-emerald-100">
                <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nearby Emergency Facilities */}
      <div className="relative overflow-hidden bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-blue-50/20" />
        <div className="relative space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-md shadow-blue-500/20">
              <MapPinned className="size-4 text-white" />
            </div>
            Nearby Facilities
          </h3>

          <div className="space-y-2">
            {facilities.map((fac, index) => (
              <div
                key={fac.id}
                className={`group/fac flex items-center justify-between p-3.5 rounded-2xl transition-all duration-200 hover:bg-slate-50 border border-transparent hover:border-slate-100 ${
                  index < facilities.length - 1 ? '' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`flex items-center justify-center size-9 rounded-xl ${
                    fac.type === 'Hospital'
                      ? 'bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-600'
                      : 'bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-600'
                  }`}>
                    {fac.type === 'Hospital' ? (
                      <Building2 className="size-4" />
                    ) : (
                      <Car className="size-4" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{fac.name}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                        fac.type === 'Hospital'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}>
                        {fac.type}
                      </span>
                      <span className="flex items-center gap-0.5 text-slate-400">
                        <Clock className="size-2.5" />
                        {fac.distance}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleGetDirections(fac.name)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg px-2.5 py-1.5 transition-all duration-200 border border-transparent hover:border-indigo-100"
                >
                  Directions
                  <ExternalLink className="size-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
