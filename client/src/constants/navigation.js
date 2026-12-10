import {
  LayoutDashboard,
  Building2,
  ScrollText,
  Users,
  Package,
  Boxes,
  MessageSquare,
  Receipt,
  BarChart3,
  Settings,
  UserCog,
} from 'lucide-react';
import { PERMISSIONS } from './permissions.js';

export const PLATFORM_NAV = [
  {
    label: 'Dashboard',
    to: '/platform',
    end: true,
    icon: LayoutDashboard,
    permission: PERMISSIONS.PLATFORM_MANAGE,
  },
  {
    label: 'Businesses',
    to: '/platform/businesses',
    icon: Building2,
    permission: PERMISSIONS.PLATFORM_MANAGE,
  },
  {
    label: 'Audit logs',
    to: '/platform/audit-logs',
    icon: ScrollText,
    permission: PERMISSIONS.PLATFORM_MANAGE,
  },
];

export const BUSINESS_NAV = [
  {
    label: 'Dashboard',
    to: '/app',
    end: true,
    icon: LayoutDashboard,
    permission: PERMISSIONS.DASHBOARD_VIEW,
  },
  {
    label: 'Customers',
    to: '/app/customers',
    icon: Users,
    permission: PERMISSIONS.CUSTOMERS_MANAGE,
  },
  {
    label: 'Products',
    to: '/app/products',
    icon: Package,
    permission: PERMISSIONS.PRODUCTS_MANAGE,
  },
  {
    label: 'Inventory',
    to: '/app/inventory',
    icon: Boxes,
    permission: PERMISSIONS.INVENTORY_VIEW,
  },
  {
    label: 'Inquiries',
    to: '/app/inquiries',
    icon: MessageSquare,
    permission: PERMISSIONS.INQUIRIES_MANAGE,
  },
  {
    label: 'Sales',
    to: '/app/sales',
    icon: Receipt,
    permission: PERMISSIONS.SALES_MANAGE,
  },
  {
    label: 'Staff',
    to: '/app/staff',
    icon: UserCog,
    permission: PERMISSIONS.USERS_MANAGE,
  },
  {
    label: 'Reports',
    to: '/app/reports',
    icon: BarChart3,
    permission: PERMISSIONS.REPORTS_VIEW,
  },
  {
    label: 'Settings',
    to: '/app/settings',
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
];
