import { Business } from '../../models/Business.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';

export async function getSettings(businessId) {
  const business = await Business.findById(businessId).lean();
  if (!business) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Business workspace not found');
  }
  return business;
}

export async function updateSettings(businessId, data) {
  const business = await Business.findByIdAndUpdate(businessId, data, {
    new: true,
    runValidators: true,
  }).lean();

  if (!business) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Business workspace not found');
  }
  return business;
}
