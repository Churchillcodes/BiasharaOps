import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { ERROR_CODES } from "../constants/errorCodes.js";
import { AUTH_COOKIE_NAME, verifyToken } from "../services/tokenService.js";

export async function authenticate(req, _res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return next(
      new ApiError(401, ERROR_CODES.UNAUTHORIZED, "Authentication required"),
    );
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return next(
      new ApiError(401, ERROR_CODES.UNAUTHORIZED, "Invalid or expired session"),
    );
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) {
    return next(
      new ApiError(
        401,
        ERROR_CODES.UNAUTHORIZED,
        "Account is inactive or unavailable",
      ),
    );
  }

  req.user = user;
  return next();
}
