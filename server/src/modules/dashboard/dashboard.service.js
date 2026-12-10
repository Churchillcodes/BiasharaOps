import mongoose from 'mongoose';
import { Product } from '../../models/Product.js';
import { Inquiry } from '../../models/Inquiry.js';
import { Sale } from '../../models/Sale.js';
import { can, PERMISSIONS } from '../../constants/permissions.js';
import { INQUIRY_STATUSES, SALE_STATUSES } from '../../constants/statuses.js';
import { roundMoney } from '../../utils/money.js';

export async function getSummary(businessId, userRole) {
  // Mongoose does not auto-cast strings inside aggregate(), so cast explicitly.
  const tenantObjectId = new mongoose.Types.ObjectId(businessId);
  const includeFinancials = can(userRole, PERMISSIONS.DASHBOARD_FINANCIALS);

  const [
    productStats,
    topLowStockItems,
    pendingInquiryCount,
    recentInquiries,
  ] = await Promise.all([
    Product.aggregate([
      { $match: { businessId: tenantObjectId, isActive: true } },
      {
        $group: {
          _id: null,
          activeProductCount: { $sum: 1 },
          totalUnitsInStock: { $sum: '$quantity' },
          lowStockCount: {
            $sum: {
              $cond: [{ $lte: ['$quantity', '$reorderThreshold'] }, 1, 0],
            },
          },
        },
      },
    ]),
    Product.find({
      businessId: tenantObjectId,
      isActive: true,
      $expr: { $lte: ['$quantity', '$reorderThreshold'] },
    })
      .sort({ quantity: 1, name: 1 })
      .limit(5)
      .select('name sku quantity reorderThreshold sellingPrice')
      .lean(),
    Inquiry.countDocuments({
      businessId: tenantObjectId,
      status: { $in: [INQUIRY_STATUSES.NEW, INQUIRY_STATUSES.IN_PROGRESS] },
    }),
    Inquiry.find({ businessId: tenantObjectId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'customerId', select: 'name' })
      .populate({ path: 'productId', select: 'name' })
      .lean(),
  ]);

  const statsRow = productStats[0] || {
    activeProductCount: 0,
    totalUnitsInStock: 0,
    lowStockCount: 0,
  };

  const summary = {
    activeProductCount: statsRow.activeProductCount,
    totalUnitsInStock: statsRow.totalUnitsInStock,
    lowStockCount: statsRow.lowStockCount,
    topLowStockItems,
    pendingInquiryCount,
    recentInquiries,
  };

  if (includeFinancials) {
    const [salesAgg, recentCompletedSales] = await Promise.all([
      Sale.aggregate([
        { $match: { businessId: tenantObjectId, status: SALE_STATUSES.COMPLETED } },
        {
          $group: {
            _id: null,
            completedSalesCount: { $sum: 1 },
            totalCompletedSalesValue: { $sum: '$total' },
          },
        },
      ]),
      Sale.find({ businessId: tenantObjectId, status: SALE_STATUSES.COMPLETED })
        .sort({ completedAt: -1, createdAt: -1 })
        .limit(5)
        .populate({ path: 'customerId', select: 'name' })
        .lean(),
    ]);

    const salesRow = salesAgg[0] || {
      completedSalesCount: 0,
      totalCompletedSalesValue: 0,
    };

    summary.financials = {
      completedSalesCount: salesRow.completedSalesCount,
      totalCompletedSalesValue: roundMoney(salesRow.totalCompletedSalesValue),
      recentCompletedSales,
    };
  }

  return summary;
}
