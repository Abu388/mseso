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
import { useAlertsLog } from '@/hooks/queries/useAlertsLog';
import type { AlertPriority } from '@/types/alerts-log';

const PRIORITY_CONFIG: Record<AlertPriority, { color: string; bgColor: string; textColor: string; ringColor: string }> = {
  Critical: { color: '#EF4444', bgColor: 'bg-red-50', textColor: 'text-red-600', ringColor: 'ring-red-500/20' },
  Major:    { color: '#F87171', bgColor: 'bg-amber-50', textColor: 'text-amber-600', ringColor: 'ring-amber-500/20' },
  Minor:    { color: '#10B981', bgColor: 'bg-emerald-50', textColor: 'text-emerald-600', ringColor: 'ring-emerald-500/20' },
  Average:  { color: '#0EA5E9', bgColor: 'bg-sky-50', textColor: 'text-sky-600', ringColor: 'ring-sky-500/20' },
};

const PRIORITY_ORDER: AlertPriority[] = ['Critical', 'Major', 'Minor', 'Average'];

function PriorityBar(props: BarShapeProps) {
  const category = (props.payload as Record<string, unknown>)?.category as AlertPriority | undefined;
  const fill = category ? (PRIORITY_CONFIG[category]?.color ?? '#94A3B8') : '#94A3B8';
  return <Rectangle {...props} fill={fill} />;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: { category: string; count: number; percentage: number } }>;
}) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-md">
        {data.category}: {data.count} alert{data.count !== 1 ? 's' : ''} ({data.percentage}%)
      </div>
    );
  }
  return null;
}

export function AlertPriorityChart() {
  const { data: alerts, isLoading } = useAlertsLog();

  const { chartData, total } = useMemo(() => {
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
      color: PRIORITY_CONFIG[priority].color,
    }));

    return { chartData, total };
  }, [alerts]);

  const maxCount = Math.max(...chartData.map((d) => d.count), 0);
  const yMax = Math.max(Math.ceil(maxCount / 5) * 5, 5);

  if (isLoading) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <div className="size-2 rounded-full bg-slate-300 animate-pulse" />
          <div className="h-4 w-48 bg-slate-100 rounded-md animate-pulse" />
        </div>
        <div className="flex items-end gap-8 h-48 pl-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-16 bg-slate-100 rounded-t-lg animate-pulse" style={{ height: `${40 + i * 20}%` }} />
              <div className="h-3 w-12 bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Active Alerts by Priority</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Distribution of {total} alert{total !== 1 ? 's' : ''} across priority levels
          </p>
        </div>
        <div className="flex items-center gap-4">
          {PRIORITY_ORDER.map((p) => {
            const cfg = PRIORITY_CONFIG[p];
            return (
              <div key={p} className="flex items-center gap-1.5">
                <div className="size-2.5 rounded-sm" style={{ backgroundColor: cfg.color }} />
                <span className="text-[10px] font-semibold text-slate-500">{p}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="h-[220px] w-full">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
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

      {/* X-Axis Labels */}
      <div className="flex justify-around">
        {chartData.map((entry) => {
          const cfg = PRIORITY_CONFIG[entry.category as AlertPriority];
          return (
            <div key={entry.category} className="flex flex-col items-center gap-1" style={{ width: '22%' }}>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${cfg.bgColor} ring-1 ${cfg.ringColor}`}>
                <span className={`text-[11px] font-bold ${cfg.textColor}`}>{entry.category}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">
                {entry.count} alert{entry.count !== 1 ? 's' : ''} · {entry.percentage}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
