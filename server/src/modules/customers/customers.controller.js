import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as customersService from './customers.service.js';

export const listCustomers = asyncHandler(async (req, res) => {
  const { items, meta } = await customersService.listCustomers(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await customersService.createCustomer(req.tenantId, req.body);
  return sendSuccess(res, customer, 201);
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await customersService.getCustomerById(req.tenantId, req.params.id);
  return sendSuccess(res, customer);
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await customersService.updateCustomer(req.tenantId, req.params.id, req.body);
  return sendSuccess(res, customer);
});

export const getCustomerActivity = asyncHandler(async (req, res) => {
  const activity = await customersService.getCustomerActivity(req.tenantId, req.params.id);
  return sendSuccess(res, activity);
});
