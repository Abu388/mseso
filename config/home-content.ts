import { FeatureItem, MetricItem, StepItem } from '@/types/home';

export const HERO_CONFIG = {
  tag: 'ACCESS & SAFETY SUITE',
  title: 'When seconds decide safety, Mseso is already moving.',
  subtitle:
    'The operational safety platform for humanitarian teams. Send life-critical alerts, plan safe routes, and monitor every field worker in real time from one command center.'
};

export const FEATURES_LIST: FeatureItem[] = [
  {
    id: 'f-1',
    title: 'Alert Control Center',
    description: 'Broadcast life-critical alerts via SMS, push, and email. Confirm status with two-tap polling.',
    iconName: 'Bell',
    href: '/features/alert-control-center'
  },
  {
    id: 'f-2',
    title: 'Safe Route Planner',
    description: 'Design, share, and update travel routes with live risk status and localized safety tips.',
    iconName: 'Route',
    href: '/features/safe-route-planner'
  },
  {
    id: 'f-3',
    title: 'Live Staff Tracking',
    description: 'See every field worker on one map. Geo-fence hot zones and get alerts on entry.',
    iconName: 'MapPin',
    href: '/features/live-staff-tracking'
  },
  {
    id: 'f-4',
    title: 'Trip Management',
    description: 'Plan missions with risk levels, assigned teams, transport, and document trails.',
    iconName: 'Users',
    href: '/features/trip-management'
  },
  {
    id: 'f-5',
    title: 'Two-Way Comms',
    description: 'Reach staff on any channel and capture structured responses when it matters most.',
    iconName: 'MessageSquare',
    href: '/features/two-way-comms'
  },
  {
    id: 'f-6',
    title: 'Compliance & Audit',
    description: 'Every alert, response, and route is logged for post-incident review and reporting.',
    iconName: 'ShieldCheck',
    href: '/features/compliance-audit'
  }
];

export const METRICS_LIST: MetricItem[] = [
  { value: '<30s', label: 'ALERT DELIVERY' },
  { value: '24/7', label: 'LIVE TRACKING' },
  { value: '12+', label: 'NUMBER OF CLIENTS' },
  { value: '68+', label: 'NUMBER OF USERS' },
  { value: '12M+', label: 'ALERTS DELIVERED' },
  { value: '99.99%', label: 'PLATFORM UPTIME' },
  { value: '4.8s', label: 'AVG. ALERT-TO-DEVICE' },
  { value: '82%', label: 'FASTER INCIDENT RESPONSE' }
];

export const STEPS_LIST: StepItem[] = [
  {
    step: '01',
    title: 'Detect',
    description: 'Threats surface through integrated feeds, staff check-ins, and geo-fence triggers.'
  },
  {
    step: '02',
    title: 'Decide',
    description: "Coordinators see who's affected, where they are, and which route keeps them safe."
  },
  {
    step: '03',
    title: 'Deploy',
    description: 'Send a targeted alert, reroute the team, and confirm safety, all in under a minute.'
  }
];
