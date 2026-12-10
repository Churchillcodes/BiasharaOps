import { ApiError } from '../utils/ApiError.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';

export async function assertOwned(Model, businessId, id, label = 'Record', session = null) {
  const query = Model.findOne({ _id: id, businessId });
  if (session) query.session(session);
  const doc = await query;
  if (!doc) {
    // 404 rather than 403 avoids confirming existence across tenants.
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, `${label} not found`);
  }
  return doc;
}

export function createTenantService(Model, label = 'Record') {
  return {
    async list(businessId, filter = {}, { page: rawPage, limit: rawLimit, sort = { createdAt: -1 }, populate = null } = {}) {
      const { page, limit, skip } = parsePagination({ page: rawPage, limit: rawLimit });
      const scopedFilter = { ...filter, businessId };

      let findQuery = Model.find(scopedFilter).sort(sort).skip(skip).limit(limit);
      if (populate) {
        findQuery = findQuery.populate(populate);
      }

      const [items, total] = await Promise.all([
        findQuery.lean(),
        Model.countDocuments(scopedFilter),
      ]);

      return { items, meta: buildMeta(page, limit, total) };
    },

    async getById(businessId, id, { populate = null } = {}) {
      let query = Model.findOne({ _id: id, businessId });
      if (populate) query = query.populate(populate);
      const doc = await query.lean();
      if (!doc) {
        throw new ApiError(404, ERROR_CODES.NOT_FOUND, `${label} not found`);
      }
      return doc;
    },

    async create(businessId, data, session = null) {
      const payload = { ...data, businessId };
      if (session) {
        const [created] = await Model.create([payload], { session });
        return created;
      }
      return Model.create(payload);
    },

    async update(businessId, id, data, session = null) {
      const query = Model.findOneAndUpdate(
        { _id: id, businessId },
        data,
        { new: true, runValidators: true, session: session || undefined }
      );
      const doc = await query;
      if (!doc) {
        throw new ApiError(404, ERROR_CODES.NOT_FOUND, `${label} not found`);
      }
      return doc;
    },
  };
}
