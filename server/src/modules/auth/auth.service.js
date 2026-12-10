import bcrypt from 'bcryptjs';
import { User } from '../../models/User.js';
import { Business } from '../../models/Business.js';
import { ACCOUNT_TYPES } from '../../constants/roles.js';
import { BUSINESS_STATUSES } from '../../constants/statuses.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';
import { signToken } from '../../services/tokenService.js';

// Precomputed once at boot so unknown-email logins still run bcrypt.compare.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('placeholder-timing-secret', 10);

function formatAuthUser(user, business = null) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    accountType: user.accountType,
    role: user.role,
    businessId: user.businessId ? user.businessId.toString() : null,
    business: business
      ? {
          id: business._id.toString(),
          name: business.name,
          type: business.type,
          status: business.status,
        }
      : null,
  };
}

export async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_PASSWORD_HASH
  );

  if (!user || !passwordMatches || !user.isActive) {
    throw new ApiError(401, ERROR_CODES.INVALID_CREDENTIALS, 'Invalid email or password');
  }

  let business = null;
  if (user.accountType === ACCOUNT_TYPES.BUSINESS) {
    business = await Business.findById(user.businessId);
    if (!business) {
      throw new ApiError(403, ERROR_CODES.FORBIDDEN, 'Assigned business workspace not found');
    }
    if (business.status === BUSINESS_STATUSES.SUSPENDED) {
      throw new ApiError(403, ERROR_CODES.WORKSPACE_SUSPENDED, 'Business workspace is suspended');
    }
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  return {
    token,
    user: formatAuthUser(user, business),
  };
}

export async function getMe(user) {
  let business = null;
  if (user.accountType === ACCOUNT_TYPES.BUSINESS) {
    business = await Business.findById(user.businessId);
    if (!business) {
      throw new ApiError(403, ERROR_CODES.FORBIDDEN, 'Assigned business workspace not found');
    }
    if (business.status === BUSINESS_STATUSES.SUSPENDED) {
      throw new ApiError(403, ERROR_CODES.WORKSPACE_SUSPENDED, 'Business workspace is suspended');
    }
  }

  return {
    user: formatAuthUser(user, business),
  };
}
