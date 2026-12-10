import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as salesService from './sales.service.js';

export const listSales = asyncHandler(async (req, res) => {
  const { items, meta } = await salesService.listSales(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const getSaleById = asyncHandler(async (req, res) => {
  const sale = await salesService.getSaleById(req.tenantId, req.params.id);
  return sendSuccess(res, sale);
});

export const createSale = asyncHandler(async (req, res) => {
  const sale = await salesService.createSale(req.tenantId, req.user._id, req.body);
  return sendSuccess(res, sale, 201);
});

export const updateSale = asyncHandler(async (req, res) => {
  const sale = await salesService.updateSale(req.tenantId, req.params.id, req.body);
  return sendSuccess(res, sale);
});

export const completeSale = asyncHandler(async (req, res) => {
  const sale = await salesService.completeSale(req.tenantId, req.user._id, req.params.id);
  return sendSuccess(res, sale);
});

export const cancelSale = asyncHandler(async (req, res) => {
  const sale = await salesService.cancelSale(req.tenantId, req.params.id);
  return sendSuccess(res, sale);
});
