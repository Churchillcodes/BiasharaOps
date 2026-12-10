import { InventoryMovement } from '../../models/InventoryMovement.js';
import { Product } from '../../models/Product.js';
import { ERROR_CODES } from '../../constants/errorCodes.js';
import { ApiError } from '../../utils/ApiError.js';
import { assertOwned } from '../../services/tenantService.js';
import { buildMeta, parsePagination } from '../../utils/pagination.js';
import { withTransaction } from '../../utils/withTransaction.js';

export async function listMovements(businessId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { businessId };

  if (query.productId) filter.productId = query.productId;
  if (query.type) filter.type = query.type;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) {
      const end = new Date(query.to);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const [items, total] = await Promise.all([
    InventoryMovement.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'productId', select: 'name sku' })
      .populate({ path: 'performedBy', select: 'fullName' })
      .lean(),
    InventoryMovement.countDocuments(filter),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}

export async function listLowStock(businessId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {
    businessId,
    isActive: true,
    $expr: { $lte: ['$quantity', '$reorderThreshold'] },
  };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ quantity: 1, name: 1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'categoryId', select: 'name' })
      .lean(),
    Product.countDocuments(filter),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}

export async function recordMovement(businessId, userId, { productId, type, quantityChange, note }) {
  return withTransaction(async (session) => {
    await assertOwned(Product, businessId, productId, 'Product', session);

    const minRequired = quantityChange < 0 ? Math.abs(quantityChange) : 0;
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: productId,
        businessId,
        quantity: { $gte: minRequired },
      },
      { $inc: { quantity: quantityChange } },
      { new: true, session }
    );

    if (!updatedProduct) {
      throw new ApiError(
        422,
        ERROR_CODES.NEGATIVE_STOCK,
        'Stock adjustment rejected: resulting stock cannot be negative'
      );
    }

    const [movement] = await InventoryMovement.create(
      [
        {
          businessId,
          productId,
          type,
          quantityChange,
          balanceAfter: updatedProduct.quantity,
          note: note || '',
          referenceType: null,
          referenceId: null,
          performedBy: userId,
        },
      ],
      { session }
    );

    return {
      movement,
      product: updatedProduct,
    };
  });
}
