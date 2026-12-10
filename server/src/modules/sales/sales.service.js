import { Sale } from '../../models/Sale.js';
import { Product } from '../../models/Product.js';
import { Customer } from '../../models/Customer.js';
import { Inquiry } from '../../models/Inquiry.js';
import { InventoryMovement } from '../../models/InventoryMovement.js';
import { INQUIRY_STATUSES, MOVEMENT_TYPES, SALE_STATUSES } from '../../constants/statuses.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';
import { roundMoney } from '../../utils/money.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { assertOwned, createTenantService } from '../../services/tenantService.js';

const saleRepo = createTenantService(Sale, 'Sale');

const SALE_POPULATE = [
  { path: 'customerId', select: 'name phone' },
  { path: 'inquiryId', select: 'description status' },
  { path: 'createdBy', select: 'fullName' },
  { path: 'completedBy', select: 'fullName' },
];

function mergeItemQuantities(rawItems) {
  const merged = new Map();
  for (const item of rawItems) {
    const key = item.productId.toString();
    merged.set(key, (merged.get(key) || 0) + item.quantity);
  }
  return Array.from(merged.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

async function buildPricedLines(businessId, rawItems, session = null) {
  const consolidated = mergeItemQuantities(rawItems);
  const lines = [];
  let total = 0;

  for (const entry of consolidated) {
    const product = await assertOwned(Product, businessId, entry.productId, 'Product', session);
    if (!product.isActive) {
      throw new ApiError(
        422,
        ERROR_CODES.INACTIVE_PRODUCT,
        `Product "${product.name}" is inactive and cannot be added to a sale`
      );
    }

    const unitPrice = roundMoney(product.sellingPrice);
    const lineTotal = roundMoney(unitPrice * entry.quantity);
    total = roundMoney(total + lineTotal);

    lines.push({
      productId: product._id,
      productName: product.name,
      unitPrice,
      quantity: entry.quantity,
      lineTotal,
    });
  }

  return { items: lines, total };
}

export async function listSales(businessId, query) {
  const filter = {
    ...(query.status ? { status: query.status } : {}),
  };

  return saleRepo.list(businessId, filter, {
    page: query.page,
    limit: query.limit,
    sort: { createdAt: -1 },
    populate: SALE_POPULATE,
  });
}

export async function getSaleById(businessId, id) {
  return saleRepo.getById(businessId, id, { populate: SALE_POPULATE });
}

export async function createSale(businessId, userId, data) {
  if (data.customerId) {
    await assertOwned(Customer, businessId, data.customerId, 'Customer');
  }

  const { items, total } = await buildPricedLines(businessId, data.items);

  const created = await saleRepo.create(businessId, {
    customerId: data.customerId || null,
    inquiryId: null,
    items,
    total,
    status: SALE_STATUSES.DRAFT,
    createdBy: userId,
  });

  return saleRepo.getById(businessId, created._id, { populate: SALE_POPULATE });
}

export async function createDraftFromInquiry(businessId, userId, inquiry, session) {
  let items = [];
  let total = 0;

  if (inquiry.productId) {
    const built = await buildPricedLines(
      businessId,
      [{ productId: inquiry.productId, quantity: 1 }],
      session
    );
    items = built.items;
    total = built.total;
  }

  const created = await saleRepo.create(
    businessId,
    {
      customerId: inquiry.customerId,
      inquiryId: inquiry._id,
      items,
      total,
      status: SALE_STATUSES.DRAFT,
      createdBy: userId,
    },
    session
  );

  return created;
}

export async function updateSale(businessId, id, data) {
  const existing = await assertOwned(Sale, businessId, id, 'Sale');
  if (existing.status !== SALE_STATUSES.DRAFT) {
    throw new ApiError(409, ERROR_CODES.SALE_NOT_EDITABLE, 'Only draft sales can be edited');
  }

  const updates = {};
  if ('customerId' in data) {
    if (data.customerId) {
      await assertOwned(Customer, businessId, data.customerId, 'Customer');
    }
    updates.customerId = data.customerId || null;
  }

  if (data.items) {
    const built = await buildPricedLines(businessId, data.items);
    updates.items = built.items;
    updates.total = built.total;
  }

  await saleRepo.update(businessId, id, updates);
  return saleRepo.getById(businessId, id, { populate: SALE_POPULATE });
}

export async function completeSale(businessId, userId, saleId) {
  await withTransaction(async (session) => {
    // Atomically claim the draft sale so concurrent requests cannot complete it twice.
    const claimed = await Sale.findOneAndUpdate(
      { _id: saleId, businessId, status: SALE_STATUSES.DRAFT },
      {
        $set: {
          status: SALE_STATUSES.COMPLETED,
          completedAt: new Date(),
          completedBy: userId,
        },
      },
      { new: true, session }
    );

    if (!claimed) {
      throw new ApiError(
        409,
        ERROR_CODES.SALE_NOT_COMPLETABLE,
        'Sale not found or already completed/cancelled'
      );
    }

    if (!claimed.items || claimed.items.length === 0) {
      throw new ApiError(
        400,
        ERROR_CODES.SALE_EMPTY,
        'Add at least one item before completing the sale'
      );
    }

    let recomputedTotal = 0;
    const updatedItems = [];

    for (const item of claimed.items) {
      // Conditional atomic update verifies active status and sufficient stock in one step.
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          businessId,
          isActive: true,
          quantity: { $gte: item.quantity },
        },
        { $inc: { quantity: -item.quantity } },
        { new: true, session }
      );

      if (!updatedProduct) {
        const productDoc = await Product.findOne({ _id: item.productId, businessId }).session(
          session
        );
        const productName = productDoc?.name || item.productName || 'product';
        if (productDoc && !productDoc.isActive) {
          throw new ApiError(
            422,
            ERROR_CODES.INACTIVE_PRODUCT,
            `Product "${productName}" is inactive and cannot be sold`
          );
        }
        throw new ApiError(
          422,
          ERROR_CODES.INSUFFICIENT_STOCK,
          `Insufficient stock for ${productName} (available: ${productDoc?.quantity ?? 0}, requested: ${item.quantity})`
        );
      }

      const unitPrice = roundMoney(updatedProduct.sellingPrice);
      const lineTotal = roundMoney(unitPrice * item.quantity);
      recomputedTotal = roundMoney(recomputedTotal + lineTotal);

      updatedItems.push({
        productId: updatedProduct._id,
        productName: updatedProduct.name,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      });

      await InventoryMovement.create(
        [
          {
            businessId,
            productId: updatedProduct._id,
            type: MOVEMENT_TYPES.SALE,
            quantityChange: -item.quantity,
            balanceAfter: updatedProduct.quantity,
            note: 'Sale completion stock deduction',
            referenceType: 'sale',
            referenceId: claimed._id,
            performedBy: userId,
          },
        ],
        { session }
      );
    }

    claimed.items = updatedItems;
    claimed.total = recomputedTotal;
    await claimed.save({ session });

    if (claimed.inquiryId) {
      await Inquiry.findOneAndUpdate(
        { _id: claimed.inquiryId, businessId },
        { $set: { status: INQUIRY_STATUSES.CONVERTED, saleId: claimed._id } },
        { session }
      );
    }
  });

  return saleRepo.getById(businessId, saleId, { populate: SALE_POPULATE });
}

export async function cancelSale(businessId, saleId) {
  await withTransaction(async (session) => {
    const claimed = await Sale.findOneAndUpdate(
      { _id: saleId, businessId, status: SALE_STATUSES.DRAFT },
      { $set: { status: SALE_STATUSES.CANCELLED } },
      { new: true, session }
    );

    if (!claimed) {
      throw new ApiError(
        409,
        ERROR_CODES.SALE_NOT_EDITABLE,
        'Sale not found or already completed/cancelled'
      );
    }

    if (claimed.inquiryId) {
      await Inquiry.findOneAndUpdate(
        {
          _id: claimed.inquiryId,
          businessId,
          saleId: claimed._id,
          status: { $ne: INQUIRY_STATUSES.CONVERTED },
        },
        { $set: { saleId: null } },
        { session }
      );
    }
  });

  return saleRepo.getById(businessId, saleId, { populate: SALE_POPULATE });
}
