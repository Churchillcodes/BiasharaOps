import { Category } from '../../models/Category.js';
import { Product } from '../../models/Product.js';
import { InventoryMovement } from '../../models/InventoryMovement.js';
import { MOVEMENT_TYPES } from '../../constants/statuses.js';
import { assertOwned, createTenantService } from '../../services/tenantService.js';
import { buildSearchFilter } from '../../utils/pagination.js';
import { roundMoney } from '../../utils/money.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { ApiError } from '../../utils/ApiError.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';

const categoryRepo = createTenantService(Category, 'Category');
const productRepo = createTenantService(Product, 'Product');

export async function listCategories(businessId, query) {
  const filter = buildSearchFilter(query.search, ['name']);
  return categoryRepo.list(businessId, filter, {
    page: query.page,
    limit: query.limit,
    sort: { name: 1 },
  });
}

export async function createCategory(businessId, data) {
  return categoryRepo.create(businessId, data);
}

export async function updateCategory(businessId, id, data) {
  return categoryRepo.update(businessId, id, data);
}

export async function listProducts(businessId, query) {
  const filter = {
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(typeof query.isActive === 'boolean' ? { isActive: query.isActive } : {}),
    ...buildSearchFilter(query.search, ['name', 'sku']),
  };

  return productRepo.list(businessId, filter, {
    page: query.page,
    limit: query.limit,
    sort: { name: 1 },
    populate: { path: 'categoryId', select: 'name' },
  });
}

export async function getProductById(businessId, id) {
  return productRepo.getById(businessId, id, {
    populate: { path: 'categoryId', select: 'name' },
  });
}

export async function createProduct(businessId, userId, data) {
  await assertOwned(Category, businessId, data.categoryId, 'Category');

  const { openingStock = 0, ...productFields } = data;
  const payload = {
    ...productFields,
    sellingPrice: roundMoney(productFields.sellingPrice),
    quantity: openingStock,
  };

  if (openingStock <= 0) {
    const created = await productRepo.create(businessId, payload);
    return productRepo.getById(businessId, created._id, {
      populate: { path: 'categoryId', select: 'name' },
    });
  }

  const created = await withTransaction(async (session) => {
    const product = await productRepo.create(businessId, payload, session);
    await InventoryMovement.create(
      [
        {
          businessId,
          productId: product._id,
          type: MOVEMENT_TYPES.OPENING,
          quantityChange: openingStock,
          balanceAfter: openingStock,
          note: 'Opening stock on product creation',
          referenceType: null,
          referenceId: null,
          performedBy: userId,
        },
      ],
      { session }
    );
    return product;
  });

  return productRepo.getById(businessId, created._id, {
    populate: { path: 'categoryId', select: 'name' },
  });
}

export async function updateProduct(businessId, id, data) {
  if (data.categoryId) {
    await assertOwned(Category, businessId, data.categoryId, 'Category');
  }

  const updateSet = { ...data };
  if ('sellingPrice' in updateSet) {
    updateSet.sellingPrice = roundMoney(updateSet.sellingPrice);
  }

  let updatePayload = updateSet;
  if ('sku' in updateSet && !updateSet.sku) {
    delete updateSet.sku;
    updatePayload = { $set: updateSet, $unset: { sku: 1 } };
  }

  const doc = await Product.findOneAndUpdate({ _id: id, businessId }, updatePayload, {
    new: true,
    runValidators: true,
  })
    .populate({ path: 'categoryId', select: 'name' })
    .lean();

  if (!doc) {
    throw new ApiError(404, ERROR_CODES.NOT_FOUND, 'Product not found');
  }

  return doc;
}
