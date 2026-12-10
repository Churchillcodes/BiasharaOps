import bcrypt from 'bcryptjs';
import { User } from '../../models/User.js';
import { ACCOUNT_TYPES, ROLES } from '../../constants/roles.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';
import { buildMeta, buildSearchFilter, parsePagination } from '../../utils/pagination.js';

export async function listUsers(businessId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {
    businessId,
    ...buildSearchFilter(query.search, ['fullName', 'email']),
  };

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}

export async function createStaff(businessId, data) {
  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await User.create({
    fullName: data.fullName,
    email: data.email,
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.STAFF,
    businessId,
    isActive: true,
  });

  return user.toJSON();
}

export async function getUserById(businessId, userId) {
  const user = await User.findOne({ _id: userId, businessId }).lean();
  if (!user) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'User not found');
  }
  return user;
}

export async function updateUser(businessId, userId, data) {
  const user = await User.findOneAndUpdate({ _id: userId, businessId }, data, {
    new: true,
    runValidators: true,
  }).lean();

  if (!user) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'User not found');
  }
  return user;
}

export async function updateUserStatus(businessId, userId, isActive, actorId) {
  if (!isActive && userId === actorId.toString()) {
    throw new ApiError(
      400,
      ERROR_CODES.CANNOT_DEACTIVATE_SELF,
      'You cannot deactivate your own account'
    );
  }

  const user = await User.findOneAndUpdate(
    { _id: userId, businessId },
    { isActive },
    { new: true }
  ).lean();

  if (!user) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'User not found');
  }
  return user;
}
