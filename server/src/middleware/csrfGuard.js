import { ApiError } from '../utils/ApiError.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

export function csrfGuard(req, _res, next) {
  if (!MUTATING_METHODS.has(req.method)) {
    return next();
  }

  const header = req.get('X-Requested-With');
  if (header !== 'XMLHttpRequest') {
    return next(
      new ApiError(403, ERROR_CODES.CSRF_REQUIRED, 'Missing required X-Requested-With header')
    );
  }

  return next();
}
