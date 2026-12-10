import bcrypt from 'bcryptjs';
import { Business } from '../../models/Business.js';
import { User } from '../../models/User.js';
import { AuditLog } from '../../models/AuditLog.js';
import { ACCOUNT_TYPES, ROLES } from '../../constants/roles.js';
import { BUSINESS_STATUSES } from '../../constants/statuses.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';
import { buildMeta, buildSearchFilter, parsePagination } from '../../utils/pagination.js';
import * as auditService from '../../services/auditService.js';

export async function listBusinesses(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {
    ...(query.status ? { status: query.status } : {}),
    ...buildSearchFilter(query.search, ['name', 'type', 'email']),
  };

  const [items, total] = await Promise.all([
    Business.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Business.countDocuments(filter),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}

export async function createBusiness(data, actor, ip) {
  const business = await Business.create({
    ...data,
    status: BUSINESS_STATUSES.ONBOARDING,
  });

  await auditService.record({
    actor,
    action: 'BUSINESS_CREATED',
    businessId: business._id,
    targetType: 'Business',
    targetId: business._id,
    metadata: { name: business.name, status: business.status },
    ip,
  });

  return business;
}

export async function getBusinessById(businessId) {
  const business = await Business.findById(businessId).lean();
  if (!business) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Business workspace not found');
  }

  const initialAdmin = await User.findOne({
    businessId,
    role: ROLES.BUSINESS_ADMIN,
  })
    .select('fullName email isActive createdAt')
    .lean();

  return {
    ...business,
    initialAdmin: initialAdmin || null,
  };
}

export async function updateBusiness(businessId, data, actor, ip) {
  const business = await Business.findByIdAndUpdate(businessId, data, {
    new: true,
    runValidators: true,
  });

  if (!business) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Business workspace not found');
  }

  await auditService.record({
    actor,
    action: 'BUSINESS_UPDATED',
    businessId: business._id,
    targetType: 'Business',
    targetId: business._id,
    metadata: { updatedFields: Object.keys(data) },
    ip,
  });

  return business;
}

export async function updateBusinessStatus(businessId, status, actor, ip) {
  const business = await Business.findById(businessId);
  if (!business) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Business workspace not found');
  }

  if (status === BUSINESS_STATUSES.ACTIVE) {
    const hasAdmin = await User.exists({ businessId, role: ROLES.BUSINESS_ADMIN });
    if (!hasAdmin) {
      throw new ApiError(
        400,
        ERROR_CODES.INVALID_STATUS_TRANSITION,
        'Create an initial Business Administrator before activating this workspace'
      );
    }
  }

  const previousStatus = business.status;
  business.status = status;
  await business.save();

  await auditService.record({
    actor,
    action: 'BUSINESS_STATUS_CHANGED',
    businessId: business._id,
    targetType: 'Business',
    targetId: business._id,
    metadata: { from: previousStatus, to: status },
    ip,
  });

  return business;
}

export async function createInitialAdmin(businessId, data, actor, ip) {
  const business = await Business.findById(businessId);
  if (!business) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Business workspace not found');
  }

  const existingAdmin = await User.exists({
    businessId,
    role: ROLES.BUSINESS_ADMIN,
  });
  if (existingAdmin) {
    throw new ApiError(
      409,
      ERROR_CODES.ADMIN_ALREADY_EXISTS,
      'An initial Business Administrator already exists for this workspace'
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const admin = await User.create({
    fullName: data.fullName,
    email: data.email,
    passwordHash,
    accountType: ACCOUNT_TYPES.BUSINESS,
    role: ROLES.BUSINESS_ADMIN,
    businessId: business._id,
    isActive: true,
  });

  await auditService.record({
    actor,
    action: 'INITIAL_ADMIN_CREATED',
    businessId: business._id,
    targetType: 'User',
    targetId: admin._id,
    metadata: { email: admin.email, role: admin.role },
    ip,
  });

  return {
    id: admin._id.toString(),
    fullName: admin.fullName,
    email: admin.email,
    accountType: admin.accountType,
    role: admin.role,
    businessId: admin.businessId.toString(),
    isActive: admin.isActive,
    createdAt: admin.createdAt,
  };
}

export async function getSummary() {
  const [grouped, recentBusinesses] = await Promise.all([
    Business.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Business.find({}).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const counts = {
    onboarding: 0,
    active: 0,
    suspended: 0,
    total: 0,
  };

  for (const row of grouped) {
    if (row._id in counts) {
      counts[row._id] = row.count;
    }
    counts.total += row.count;
  }

  return { counts, recentBusinesses };
}

export async function listAuditLogs(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {
    ...(query.businessId ? { businessId: query.businessId } : {}),
    ...(query.action ? { action: query.action } : {}),
  };

  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'actorId', select: 'fullName email' })
      .populate({ path: 'businessId', select: 'name' })
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}
