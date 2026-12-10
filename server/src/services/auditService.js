import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../utils/logger.js';

export async function record({
  actor = null,
  action,
  businessId = null,
  targetType = null,
  targetId = null,
  metadata = {},
  ip = null,
}) {
  try {
    await AuditLog.create({
      actorId: actor?._id || actor?.id || null,
      actorRole: actor?.role || null,
      action,
      businessId: businessId || null,
      targetType,
      targetId: targetId || null,
      metadata,
      ip,
    });
  } catch (err) {
    logger.warn('Failed to write audit log', { action, reason: err.message });
  }
}
