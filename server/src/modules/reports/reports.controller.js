import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as reportsService from './reports.service.js';

export const getSalesReport = asyncHandler(async (req, res) => {
  const report = await reportsService.getSalesReport(req.tenantId, req.query);
  return sendSuccess(res, report);
});

export const getInventoryReport = asyncHandler(async (req, res) => {
  const report = await reportsService.getInventoryReport(req.tenantId);
  return sendSuccess(res, report);
});
