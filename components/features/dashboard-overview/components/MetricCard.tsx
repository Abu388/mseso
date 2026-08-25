'use client';

import * as LucideIcons from 'lucide-react';
import { StatMetric } from '@/types/dashboard';

interface MetricCardProps {
  data: StatMetric;
}

const ACCENT_MAP: Record<string, { gradient: string; iconBg: string; iconText: string; bar: string; ring: string }> = {
  'text-blue-600': {
    gradient: 'from-blue-500 to-blue-600',
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-600',
    bar: 'bg-blue-500',
    ring: 'ring-blue-500/20',
  },
  'text-orange-500': {
    gradient: 'from-orange-400 to-orange-500',
    iconBg: 'bg-orange-50',
    iconText: 'text-orange-500',
    bar: 'bg-orange-500',
    ring: 'ring-orange-500/20',
  },
  'text-yellow-500': {
    gradient: 'from-yellow-400 to-amber-500',
    iconBg: 'bg-yellow-50',
    iconText: 'text-yellow-500',
    bar: 'bg-yellow-500',
    ring: 'ring-yellow-500/20',
  },
  'text-green-600': {
    gradient: 'from-emerald-500 to-green-600',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    bar: 'bg-emerald-500',
    ring: 'ring-emerald-500/20',
  },
  'text-purple-600': {
    gradient: 'from-purple-500 to-purple-600',
    iconBg: 'bg-purple-50',
    iconText: 'text-purple-600',
    bar: 'bg-purple-500',
    ring: 'ring-purple-500/20',
  },
};

const FALLBACK = {
  gradient: 'from-slate-400 to-slate-500',
  iconBg: 'bg-slate-50',
  iconText: 'text-slate-500',
  bar: 'bg-slate-400',
  ring: 'ring-slate-400/20',
};

function MiniBarChart({ bar }: { bar: string }) {
  const heights = [40, 70, 50, 90, 60, 80, 45];
  return (
    <div className="flex items-end gap-[3px] h-8 opacity-40 group-hover:opacity-70 transition-opacity duration-300">
      {heights.map((h, i) => (
        <div
          key={i}
          className={`w-[3px] rounded-full ${bar} transition-all duration-300`}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

export const MetricCard = ({ data }: MetricCardProps) => {
  const { iconName, label, value, subtitle, color, trend } = data;
  const LucideIcon = (LucideIcons[iconName as keyof typeof LucideIcons] || LucideIcons.HelpCircle) as React.ElementType;
  const accent = ACCENT_MAP[color] ?? FALLBACK;

  return (
    <div className="group relative bg-white rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden transition-all duration-300 hover:shadow-md hover:shadow-gray-200/50 hover:-translate-y-0.5">
      {/* Top accent gradient line */}
      <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${accent.gradient}`} />

      <div className="p-5 sm:p-6 flex flex-col gap-4">
        {/* Header: icon + mini chart */}
        <div className="flex items-start justify-between">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent.iconBg} ring-1 ${accent.ring} transition-transform duration-200 group-hover:scale-105`}>
            <LucideIcon className={`h-5 w-5 ${accent.iconText}`} strokeWidth={2.2} />
          </div>
          <MiniBarChart bar={accent.bar} />
        </div>

        {/* Value + Label */}
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 leading-none">
            {value}
          </h2>
          <p className="text-gray-500 font-medium text-sm">{label}</p>
        </div>

        {/* Footer: subtitle + trend */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100/80">
          <p className="text-gray-400 text-xs font-medium">{subtitle}</p>
          {trend && (
            <div className={`flex items-center gap-1 text-xs font-semibold ${
              trend.isPositive ? 'text-emerald-600' : 'text-red-500'
            }`}>
              {trend.isPositive ? (
                <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
                  <path d="M7 11V3M7 3L3 7M7 3L11 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
                  <path d="M7 3V11M7 11L3 7M7 11L11 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
              <span>{trend.value}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
