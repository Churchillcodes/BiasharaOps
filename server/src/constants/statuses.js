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
