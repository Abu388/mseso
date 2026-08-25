'use client';

import { Users, TrendingUp, Key, UserPlus } from 'lucide-react';
import { UserManagementStats } from '@/types/user-management';

interface Props {
  stats: UserManagementStats;
}

const cards = [
  {
    label: 'Total Users',
    value: (s: UserManagementStats) => s.totalUsers.toLocaleString(),
    subtitle: 'Across all departments',
    icon: Users,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    label: 'Active Users',
    value: (s: UserManagementStats) => s.activeUsers.toLocaleString(),
    subtitle: 'Online in the last 24h',
    icon: TrendingUp,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    label: 'Roles Defined',
    value: (s: UserManagementStats) => String(s.rolesDefined),
    subtitle: 'Custom roles configured',
    icon: Key,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-500',
  },
  {
    label: 'Pending Invites',
    value: (s: UserManagementStats) => String(s.pendingInvites),
    subtitle: 'Waiting for activation',
    icon: UserPlus,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-500',
  },
];

export default function UserStatsCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center gap-4"
          >
            <div
              className={`size-11 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0`}
            >
              <Icon className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                {card.label}
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                {card.value(stats)}
              </h3>
              <p className="text-[11px] text-slate-400">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
