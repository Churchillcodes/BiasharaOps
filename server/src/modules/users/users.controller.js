import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as usersService from './users.service.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { items, meta } = await usersService.listUsers(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await usersService.createStaff(req.tenantId, req.body);
  return sendSuccess(res, user, 201);
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.tenantId, req.params.id);
  return sendSuccess(res, user);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await usersService.updateUser(req.tenantId, req.params.id, req.body);
  return sendSuccess(res, user);
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await usersService.updateUserStatus(
    req.tenantId,
    req.params.id,
    req.body.isActive,
    req.user._id
  );
  return sendSuccess(res, user);
});
