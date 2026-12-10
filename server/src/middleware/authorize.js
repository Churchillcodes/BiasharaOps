import { can } from '../constants/permissions.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';
import * as auditService from '../services/auditService.js';
import { logger } from '../utils/logger.js';

export function authorize(permission) {
  return async (req, _res, next) => {
    if (!req.user || !can(req.user.role, permission)) {
      logger.warn('Permission denied', {
        actorId: req.user?._id?.toString(),
        role: req.user?.role,
        permission,
        path: req.originalUrl,
      });
      await auditService.record({
        actor: req.user,
        action: 'FORBIDDEN_PERMISSION_ATTEMPT',
        businessId: req.user?.businessId || null,
        targetType: 'Permission',
        metadata: { permission, path: req.originalUrl, method: req.method },
        ip: req.ip,
      });
      return next(new ApiError(403, ERROR_CODES.FORBIDDEN, 'Insufficient permissions'));
    }

    return next();
  };
}
