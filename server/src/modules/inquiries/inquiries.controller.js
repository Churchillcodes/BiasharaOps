import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as inquiriesService from './inquiries.service.js';

export const listInquiries = asyncHandler(async (req, res) => {
  const { items, meta } = await inquiriesService.listInquiries(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const getInquiryById = asyncHandler(async (req, res) => {
  const inquiry = await inquiriesService.getInquiryById(req.tenantId, req.params.id);
  return sendSuccess(res, inquiry);
});

export const createInquiry = asyncHandler(async (req, res) => {
  const inquiry = await inquiriesService.createInquiry(req.tenantId, req.user._id, req.body);
  return sendSuccess(res, inquiry, 201);
});

export const updateInquiry = asyncHandler(async (req, res) => {
  const inquiry = await inquiriesService.updateInquiry(req.tenantId, req.params.id, req.body);
  return sendSuccess(res, inquiry);
});

export const convertInquiry = asyncHandler(async (req, res) => {
  const sale = await inquiriesService.convertInquiry(req.tenantId, req.user._id, req.params.id);
  return sendSuccess(res, sale, 201);
});
