import mongoose from 'mongoose';
import { Sale } from '../../models/Sale.js';
import { Product } from '../../models/Product.js';
import { InventoryMovement } from '../../models/InventoryMovement.js';
import { SALE_STATUSES } from '../../constants/statuses.js';
import { roundMoney } from '../../utils/money.js';

export async function getSalesReport(businessId, { from, to }) {
  const tenantObjectId = new mongoose.Types.ObjectId(businessId);

  const dateMatch = {};
  if (from) dateMatch.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    dateMatch.$lte = end;
  }

  const matchStage = {
    businessId: tenantObjectId,
    status: SALE_STATUSES.COMPLETED,
    ...(from || to ? { completedAt: dateMatch } : {}),
  };

  const [totalsAgg, byDay, topProducts] = await Promise.all([
    Sale.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          total: { $sum: '$total' },
        },
      },
    ]),
    Sale.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: { $ifNull: ['$completedAt', '$createdAt'] },
            },
          },
          count: { $sum: 1 },
          total: { $sum: '$total' },
        },
      },
      { $sort: { _id: -1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          count: 1,
          total: 1,
        },
      },
    ]),
    Sale.aggregate([
      { $match: matchStage },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          productName: { $first: '$items.productName' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.lineTotal' },
        },
      },
      { $sort: { revenue: -1, unitsSold: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          productName: 1,
          unitsSold: 1,
          revenue: 1,
        },
      },
    ]),
  ]);

  const totals = totalsAgg[0] || { count: 0, total: 0 };

  return {
    count: totals.count,
    total: roundMoney(totals.total),
    byDay: byDay.map((row) => ({
      ...row,
      total: roundMoney(row.total),
    })),
    topProducts: topProducts.map((row) => ({
      ...row,
      revenue: roundMoney(row.revenue),
    })),
  };
}

export async function getInventoryReport(businessId) {
  const tenantObjectId = new mongoose.Types.ObjectId(businessId);

  const [products, movementsSummary] = await Promise.all([
    Product.find({ businessId: tenantObjectId, isActive: true })
      .sort({ name: 1 })
      .populate({ path: 'categoryId', select: 'name' })
      .lean(),
    InventoryMovement.aggregate([
      { $match: { businessId: tenantObjectId } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalUnitsChanged: { $sum: '$quantityChange' },
        },
      },
      {
        $project: {
          _id: 0,
          type: '$_id',
          count: 1,
          totalUnitsChanged: 1,
        },
      },
    ]),
  ]);

  const lowStockItems = products.filter((p) => p.quantity <= p.reorderThreshold);
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const stockValue = roundMoney(
    products.reduce((sum, p) => sum + p.quantity * p.sellingPrice, 0)
  );

  return {
    activeProductCount: products.length,
    totalUnits,
    stockValue,
    lowStockCount: lowStockItems.length,
    lowStockItems,
    stockLevels: products,
    movementsSummary,
  };
}
