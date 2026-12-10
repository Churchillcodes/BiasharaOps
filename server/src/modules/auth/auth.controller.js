import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  getClearCookieOptions,
} from '../../services/tokenService.js';
import * as authService from './auth.service.js';

export const login = asyncHandler(async (req, res) => {
  const { token, user } = await authService.login(req.body);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
  return sendSuccess(res, { user });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  return sendSuccess(res, { loggedOut: true });
});

export const me = asyncHandler(async (req, res) => {
  const result = await authService.getMe(req.user);
  return sendSuccess(res, result);
});
