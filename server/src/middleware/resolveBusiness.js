import { Business } from '../models/Business.js';
import { ACCOUNT_TYPES } from '../constants/roles.js';
import { BUSINESS_STATUSES } from '../constants/statuses.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';
import * as auditService from '../services/auditService.js';
import { logger } from '../utils/logger.js';

export async function resolveBusiness(req, _res, next) {
  if (!req.user || req.user.accountType !== ACCOUNT_TYPES.BUSINESS) {
    logger.warn('Non-business account attempted business route', {
      actorId: req.user?._id?.toString(),
      path: req.originalUrl,
    });
    await auditService.record({
      actor: req.user,
      action: 'FORBIDDEN_BUSINESS_ROUTE_ATTEMPT',
      targetType: 'Route',
      metadata: { path: req.originalUrl, method: req.method },
      ip: req.ip,
    });
    return next(new ApiError(403, ERROR_CODES.FORBIDDEN, 'Business workspace access required'));
  }

  const business = await Business.findById(req.user.businessId);
  if (!business) {
    return next(new ApiError(403, ERROR_CODES.FORBIDDEN, 'Assigned business workspace not found'));
  }

  if (business.status === BUSINESS_STATUSES.SUSPENDED) {
    return next(
      new ApiError(403, ERROR_CODES.WORKSPACE_SUSPENDED, 'Business workspace is suspended')
    );
  }

  req.tenantId = business._id;
  req.business = business;
  return next();
}
