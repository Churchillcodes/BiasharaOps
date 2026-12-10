export const BUSINESS_STATUSES = Object.freeze({
  ONBOARDING: 'onboarding',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
});

export const INQUIRY_STATUSES = Object.freeze({
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  CONVERTED: 'converted',
  CLOSED: 'closed',
});

export const INQUIRY_SOURCES = Object.freeze({
  WALK_IN: 'walk_in',
  PHONE: 'phone',
  WHATSAPP: 'whatsapp',
  OTHER: 'other',
});

export const SALE_STATUSES = Object.freeze({
  DRAFT: 'draft',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

export const MOVEMENT_TYPES = Object.freeze({
  OPENING: 'opening',
  STOCK_IN: 'stock_in',
  ADJUSTMENT: 'adjustment',
  SALE: 'sale',
});

export const STATUS_TONES = Object.freeze({
  onboarding: { label: 'Onboarding', tone: 'warning' },
  active: { label: 'Active', tone: 'success' },
  suspended: { label: 'Suspended', tone: 'danger' },
  inactive: { label: 'Inactive', tone: 'neutral' },
  new: { label: 'New', tone: 'primary' },
  in_progress: { label: 'In progress', tone: 'warning' },
  converted: { label: 'Converted', tone: 'success' },
  closed: { label: 'Closed', tone: 'neutral' },
  draft: { label: 'Draft', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
  low_stock: { label: 'Low stock', tone: 'warning' },
  in_stock: { label: 'In stock', tone: 'success' },
  opening: { label: 'Opening', tone: 'neutral' },
  stock_in: { label: 'Stock in', tone: 'success' },
  adjustment: { label: 'Adjustment', tone: 'warning' },
  sale: { label: 'Sale', tone: 'primary' },
});
