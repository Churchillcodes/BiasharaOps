import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as inventoryService from './inventory.service.js';

export const listMovements = asyncHandler(async (req, res) => {
  const { items, meta } = await inventoryService.listMovements(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const listLowStock = asyncHandler(async (req, res) => {
  const { items, meta } = await inventoryService.listLowStock(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const recordMovement = asyncHandler(async (req, res) => {
  const result = await inventoryService.recordMovement(req.tenantId, req.user._id, req.body);
  return sendSuccess(res, result, 201);
});
