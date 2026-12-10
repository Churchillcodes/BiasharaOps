import { ROLES } from './roles.js';

export const PERMISSIONS = Object.freeze({
  PLATFORM_MANAGE: 'platform:manage',
  USERS_MANAGE: 'users:manage',
  CUSTOMERS_MANAGE: 'customers:manage',
  PRODUCTS_VIEW: 'products:view',
  PRODUCTS_MANAGE: 'products:manage',
  INVENTORY_VIEW: 'inventory:view',
  INVENTORY_RECORD: 'inventory:record',
  INQUIRIES_MANAGE: 'inquiries:manage',
  SALES_MANAGE: 'sales:manage',
  DASHBOARD_VIEW: 'dashboard:view',
  DASHBOARD_FINANCIALS: 'dashboard:financials',
  REPORTS_VIEW: 'reports:view',
  SETTINGS_MANAGE: 'settings:manage',
});

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.PLATFORM_ADMIN]: [PERMISSIONS.PLATFORM_MANAGE],
  [ROLES.BUSINESS_ADMIN]: [
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.CUSTOMERS_MANAGE,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_MANAGE,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_RECORD,
    PERMISSIONS.INQUIRIES_MANAGE,
    PERMISSIONS.SALES_MANAGE,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.DASHBOARD_FINANCIALS,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.SETTINGS_MANAGE,
  ],
  [ROLES.STAFF]: [
    PERMISSIONS.CUSTOMERS_MANAGE,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INQUIRIES_MANAGE,
    PERMISSIONS.SALES_MANAGE,
    PERMISSIONS.DASHBOARD_VIEW,
  ],
});

export function can(role, permission) {
  if (!role || !permission) return false;
  const list = ROLE_PERMISSIONS[role];
  return Array.isArray(list) && list.includes(permission);
}
