import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as platformService from './platform.service.js';

export const listBusinesses = asyncHandler(async (req, res) => {
  const { items, meta } = await platformService.listBusinesses(req.query);
  return sendList(res, items, meta);
});

export const createBusiness = asyncHandler(async (req, res) => {
  const business = await platformService.createBusiness(req.body, req.user, req.ip);
  return sendSuccess(res, business, 201);
});

export const getBusinessById = asyncHandler(async (req, res) => {
  const business = await platformService.getBusinessById(req.params.id);
  return sendSuccess(res, business);
});

export const updateBusiness = asyncHandler(async (req, res) => {
  const business = await platformService.updateBusiness(req.params.id, req.body, req.user, req.ip);
  return sendSuccess(res, business);
});

export const updateBusinessStatus = asyncHandler(async (req, res) => {
  const business = await platformService.updateBusinessStatus(
    req.params.id,
    req.body.status,
    req.user,
    req.ip
  );
  return sendSuccess(res, business);
});

export const createInitialAdmin = asyncHandler(async (req, res) => {
  const admin = await platformService.createInitialAdmin(
    req.params.id,
    req.body,
    req.user,
    req.ip
  );
  return sendSuccess(res, admin, 201);
});

export const getSummary = asyncHandler(async (_req, res) => {
  const summary = await platformService.getSummary();
  return sendSuccess(res, summary);
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const { items, meta } = await platformService.listAuditLogs(req.query);
  return sendList(res, items, meta);
});
