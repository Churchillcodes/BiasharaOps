import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as businessesService from './businesses.service.js';

export const getSettings = asyncHandler(async (req, res) => {
  const business = await businessesService.getSettings(req.tenantId);
  return sendSuccess(res, business);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const business = await businessesService.updateSettings(req.tenantId, req.body);
  return sendSuccess(res, business);
});
