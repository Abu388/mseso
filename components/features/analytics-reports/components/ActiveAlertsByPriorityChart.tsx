'use client';

import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Rectangle,
  Tooltip,
  type BarShapeProps,
} from 'recharts';
import { Loader2, AlertTriangle, TrendingUp, Shield, Activity } from 'lucide-react';
import { useAlertsLog } from '@/hooks/queries/useAlertsLog';
import type { AlertPriority } from '@/types/alerts-log';

const PRIORITY_ORDER: AlertPriority[] = ['Critical', 'Major', 'Minor', 'Average'];

const PRIORITY_META: Record<AlertPriority, { color: string; gradient: string; bg: string; ring: string; icon: typeof AlertTriangle }> = {
  Critical: { color: '#EF4444', gradient: 'from-red-500 to-rose-600', bg: 'bg-red-50', ring: 'ring-red-500/20', icon: AlertTriangle },
  Major:    { color: '#F87171', gradient: 'from-orange-400 to-red-400', bg: 'bg-orange-50', ring: 'ring-orange-500/20', icon: TrendingUp },
  Minor:    { color: '#10B981', gradient: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50', ring: 'ring-emerald-500/20', icon: Shield },
  Average:  { color: '#0EA5E9', gradient: 'from-sky-500 to-blue-500', bg: 'bg-sky-50', ring: 'ring-sky-500/20', icon: Activity },
};

function PriorityBar(props: BarShapeProps) {
  const category = (props.payload as Record<string, unknown>)?.category as AlertPriority | undefined;
  const fill = category ? (PRIORITY_META[category]?.color ?? '#94A3B8') : '#94A3B8';
  return <Rectangle {...props} fill={fill} />;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: { category: string; count: number; percentage: number } }>;
}) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  const meta = PRIORITY_META[data.category as AlertPriority];
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-gray-100 shadow-xl px-4 py-3 min-w-[160px]">
      <div className="flex items-center gap-2 mb-1.5">
        <div className="size-2 rounded-full" style={{ backgroundColor: meta?.color }} />
        <span className="text-xs font-bold text-slate-800">{data.category}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-extrabold text-slate-900">{data.count}</span>
        <span className="text-[11px] font-semibold text-slate-400">
          {data.percentage}% of total
        </span>
      </div>
    </div>
  );
}

function StatTile({ priority, count, total }: { priority: AlertPriority; count: number; total: number }) {
  const meta = PRIORITY_META[priority];
  const Icon = meta.icon;
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="group relative flex flex-col items-center gap-2 rounded-2xl bg-white border border-gray-100 p-4 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 overflow-hidden">
      {/* Top accent line */}
      <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${meta.gradient}`} />

      {/* Icon */}
      <div className={`flex items-center justify-center size-10 rounded-xl ${meta.bg} ring-1 ${meta.ring} transition-transform duration-300 group-hover:scale-110`}>
        <Icon className="size-5" style={{ color: meta.color }} />
      </div>

      {/* Count */}
      <span className="text-2xl font-extrabold tracking-tight" style={{ color: meta.color }}>
        {count}
      </span>

      {/* Label + percentage */}
      <div className="text-center">
        <p className="text-[11px] font-bold text-slate-700">{priority}</p>
        <p className="text-[10px] font-medium text-slate-400">{percentage}%</p>
      </div>

      {/* Mini progress bar */}
      <div className="w-full h-1 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r transition-all duration-700"
          style={{
            background: `linear-gradient(90deg, ${meta.color}CC, ${meta.color})`,
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

function TotalIndicator({ total }: { total: number }) {
  const circumference = 2 * Math.PI * 36;
  const progress = Math.min(total / 50, 1);
  const offset = circumference - progress * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="88" height="88" className="-rotate-90">
        <circle
          cx="44"
          cy="44"
          r="36"
          fill="none"
          stroke="#F1F5F9"
          strokeWidth="6"
        />
        <circle
          cx="44"
          cy="44"
          r="36"
          fill="none"
          stroke="url(#totalGradient)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="totalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold text-slate-900">{total}</span>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total</span>
      </div>
    </div>
  );
}

export default function ActiveAlertsByPriorityChart() {
  const { data: alerts, isLoading } = useAlertsLog();

  const { chartData, total, counts } = useMemo(() => {
    const all = alerts ?? [];
    const total = all.length;
    const counts: Record<AlertPriority, number> = { Critical: 0, Major: 0, Minor: 0, Average: 0 };

    for (const alert of all) {
      counts[alert.priority] += 1;
    }

    const chartData = PRIORITY_ORDER.map((priority) => ({
      category: priority,
      count: counts[priority],
      percentage: total > 0 ? Math.round((counts[priority] / total) * 100) : 0,
    }));

    return { chartData, total, counts };
  }, [alerts]);

  const maxCount = Math.max(...chartData.map((d) => d.count), 0);
  const yMax = Math.max(Math.ceil(maxCount / 5) * 5, 5);

  if (isLoading) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xs">
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-500" />
        <div className="flex h-[420px] items-center justify-center gap-3 p-6">
          <Loader2 className="size-5 animate-spin text-indigo-600" />
          <span className="text-xs font-medium text-slate-400">Loading priority analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xs transition-shadow duration-300 hover:shadow-md">
      {/* Top gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-500" />

      {/* Header */}
      <div className="relative px-6 pt-6 pb-4">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/40 via-white to-purple-50/30" />
        <div className="relative flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-slate-900">
              Active Alerts by Priority
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Distribution of{' '}
              <span className="font-bold text-indigo-600">{total}</span>{' '}
              alert{total !== 1 ? 's' : ''} across priority levels
            </p>
          </div>
          <TotalIndicator total={total} />
        </div>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

      {/* Priority stat tiles */}
      <div className="px-6 py-5">
        <div className="grid grid-cols-4 gap-3">
          {PRIORITY_ORDER.map((priority) => (
            <StatTile
              key={priority}
              priority={priority}
              count={counts[priority]}
              total={total}
            />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="mx-6 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

      {/* Chart */}
      <div className="px-6 py-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="size-1.5 rounded-full bg-indigo-500 animate-pulse" />
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Live Distribution</span>
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer height="100%" width="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="0" stroke="#F1F5F9" vertical={false} />

              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 500 }}
                tickLine={false}
                axisLine={false}
                domain={[0, yMax]}
                allowDataOverflow={false}
              />

              <XAxis
                dataKey="category"
                tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                dy={10}
              />

              <Tooltip
                cursor={{ fill: 'transparent' }}
                content={<CustomTooltip />}
              />

              <Bar
                dataKey="count"
                barSize={52}
                radius={[12, 12, 0, 0]}
                shape={PriorityBar}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>


    </div>
  );
}
