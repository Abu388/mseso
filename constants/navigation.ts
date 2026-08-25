import {
  LayoutGrid,
  AlertCircle,
  MapPin,
  Users,
  PlusCircle,
  MessageSquare,
  Radio,
  PieChart,
  Settings,
  UserCheck,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface RouteMeta {
  title: string;
  breadcrumbs: BreadcrumbItem[];
}

export const ROUTE_METADATA: Record<string, RouteMeta> = {
  "/dashboard-overview": {
    title: "Dashboard Overview",
    breadcrumbs: [{ label: "Dashboard Overview" }],
  },
  "/incident-management": {
    title: "Incident Management",
    breadcrumbs: [{ label: "Incident Management" }],
  },
  "/trip-management": {
    title: "Trip Management",
    breadcrumbs: [{ label: "Trip Management" }],
  },
  "/trip-management/create": {
    title: "Create Trip",
    breadcrumbs: [
      { label: "Trip Management", href: "/trip-management" },
      { label: "Create Trip" },
    ],
  },
  "/staff-tracking": {
    title: "Staff Tracking",
    breadcrumbs: [{ label: "Staff Tracking" }],
  },
  "/alert-control-center": {
    title: "Alert Control Center",
    breadcrumbs: [{ label: "Alert Control Center" }],
  },
  "/alert-control-center/create": {
    title: "Create Alert",
    breadcrumbs: [
      { label: "Alert Control Center", href: "/alert-control-center" },
      { label: "Create Alert" },
    ],
  },
  "/communication-center": {
    title: "Communication Center",
    breadcrumbs: [{ label: "Communication Center" }],
  },
  "/sos-center": {
    title: "SOS Center",
    breadcrumbs: [{ label: "SOS Center" }],
  },
  "/analytics-reports": {
    title: "Analytics & Reports",
    breadcrumbs: [{ label: "Analytics & Reports" }],
  },
  "/settings": {
    title: "Settings",
    breadcrumbs: [{ label: "Settings" }],
  },
  "/user-role-management": {
    title: "User & Role Management",
    breadcrumbs: [{ label: "User & Role Management" }],
  },
  "/support": {
    title: "Support",
    breadcrumbs: [{ label: "Support" }],
  },
  "/support/faqs": {
    title: "FAQs",
    breadcrumbs: [
      { label: "Support", href: "/support" },
      { label: "FAQs" },
    ],
  },
  "/support/knowledge-base": {
    title: "Knowledge Base",
    breadcrumbs: [
      { label: "Support", href: "/support" },
      { label: "Knowledge Base" },
    ],
  },
  "/support/reported-bugs": {
    title: "Reported Bugs",
    breadcrumbs: [
      { label: "Support", href: "/support" },
      { label: "Reported Bugs" },
    ],
  },
  "/safe-route": {
    title: "Safe Route",
    breadcrumbs: [{ label: "Safe Route" }],
  },
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard Overview", href: "/dashboard-overview", icon: LayoutGrid },
  { label: "Incident Management", href: "/incident-management", icon: AlertCircle },
  { label: "Trip Management", href: "/trip-management", icon: MapPin },
  { label: "Staff Tracking", href: "/staff-tracking", icon: Users },
  { label: "Alert Control Center", href: "/alert-control-center", icon: PlusCircle },
  { label: "Communication Center", href: "/communication-center", icon: MessageSquare },
  { label: "SOS Center", href: "/sos-center", icon: Radio },
  { label: "Analytics & Reports", href: "/analytics-reports", icon: PieChart },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "User & Role Management", href: "/user-role-management", icon: UserCheck },
  { label: "Support", href: "/support", icon: HelpCircle },
];
