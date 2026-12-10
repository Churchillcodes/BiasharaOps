import { Inquiry } from '../../models/Inquiry.js';
import { Customer } from '../../models/Customer.js';
import { Product } from '../../models/Product.js';
import { INQUIRY_STATUSES } from '../../constants/statuses.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';
import { assertOwned, createTenantService } from '../../services/tenantService.js';
import { buildSearchFilter } from '../../utils/pagination.js';
import { withTransaction } from '../../utils/withTransaction.js';
import * as salesService from '../sales/sales.service.js';

const inquiryRepo = createTenantService(Inquiry, 'Inquiry');

const INQUIRY_POPULATE = [
  { path: 'customerId', select: 'name phone' },
  { path: 'productId', select: 'name sellingPrice quantity isActive' },
  { path: 'createdBy', select: 'fullName' },
];

export async function listInquiries(businessId, query) {
  const filter = {
    ...(query.status ? { status: query.status } : {}),
    ...buildSearchFilter(query.search, ['description']),
  };

  return inquiryRepo.list(businessId, filter, {
    page: query.page,
    limit: query.limit,
    sort: { createdAt: -1 },
    populate: INQUIRY_POPULATE,
  });
}

export async function getInquiryById(businessId, id) {
  return inquiryRepo.getById(businessId, id, { populate: INQUIRY_POPULATE });
}

export async function createInquiry(businessId, userId, data) {
  await assertOwned(Customer, businessId, data.customerId, 'Customer');
  if (data.productId) {
    await assertOwned(Product, businessId, data.productId, 'Product');
  }

  const created = await inquiryRepo.create(businessId, {
    customerId: data.customerId,
    productId: data.productId || null,
    description: data.description,
    source: data.source,
    status: INQUIRY_STATUSES.NEW,
    createdBy: userId,
  });

  return inquiryRepo.getById(businessId, created._id, { populate: INQUIRY_POPULATE });
}

export async function updateInquiry(businessId, id, data) {
  const existing = await assertOwned(Inquiry, businessId, id, 'Inquiry');

  if (
    existing.status === INQUIRY_STATUSES.CONVERTED ||
    existing.status === INQUIRY_STATUSES.CLOSED
  ) {
    throw new ApiError(
      409,
      ERROR_CODES.INVALID_STATUS_TRANSITION,
      `Inquiry is ${existing.status} and cannot be modified`
    );
  }

  if (data.customerId) {
    await assertOwned(Customer, businessId, data.customerId, 'Customer');
  }
  if (data.productId) {
    await assertOwned(Product, businessId, data.productId, 'Product');
  }

  await inquiryRepo.update(businessId, id, data);
  return inquiryRepo.getById(businessId, id, { populate: INQUIRY_POPULATE });
}

export async function convertInquiry(businessId, userId, id) {
  return withTransaction(async (session) => {
    const inquiry = await assertOwned(Inquiry, businessId, id, 'Inquiry', session);

    if (
      inquiry.status === INQUIRY_STATUSES.CONVERTED ||
      inquiry.status === INQUIRY_STATUSES.CLOSED ||
      inquiry.saleId
    ) {
      throw new ApiError(
        409,
        ERROR_CODES.INQUIRY_NOT_CONVERTIBLE,
        'This inquiry is already closed, converted, or linked to a sale'
      );
    }

    const draftSale = await salesService.createDraftFromInquiry(
      businessId,
      userId,
      inquiry,
      session
    );

    inquiry.saleId = draftSale._id;
    if (inquiry.status === INQUIRY_STATUSES.NEW) {
      inquiry.status = INQUIRY_STATUSES.IN_PROGRESS;
    }
    await inquiry.save({ session });

    return draftSale;
  });
}
