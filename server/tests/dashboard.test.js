import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Business } from '../src/models/Business.js';
import { Product } from '../src/models/Product.js';
import { InventoryMovement } from '../src/models/InventoryMovement.js';
import { Sale } from '../src/models/Sale.js';
import { Inquiry } from '../src/models/Inquiry.js';
import { INQUIRY_STATUSES, SALE_STATUSES } from '../src/constants/statuses.js';
import { DEMO_PASSWORD, seedDatabase } from '../scripts/seed.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from './setup.js';

const CSRF = { 'X-Requested-With': 'XMLHttpRequest' };

describe('Phase 5: Dashboard Reconciliation & Full Seed (TC-10)', () => {
  const app = createApp();

  beforeAll(async () => {
    await connectTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    await seedDatabase({ reset: true });
  });

  async function loginAs(email) {
    const agent = request.agent(app);
    const res = await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email, password: DEMO_PASSWORD });
    return { agent, res };
  }

  it('TC-10: dashboard metrics reconcile with underlying records and omit financials for staff', async () => {
    const bizA = await Business.findOne({ email: 'admin@kiambuhardware.test' });
    const { agent: adminAgent } = await loginAs('admin@kiambuhardware.test');
    const { agent: staffAgent } = await loginAs('kamau@kiambuhardware.test');

    const adminDash = await adminAgent.get('/api/v1/dashboard/summary');
    expect(adminDash.status).toBe(200);
    const d = adminDash.body.data;

    const activeProducts = await Product.find({ businessId: bizA._id, isActive: true }).lean();
    const expectedUnits = activeProducts.reduce((sum, p) => sum + p.quantity, 0);
    const expectedLowStock = activeProducts.filter((p) => p.quantity <= p.reorderThreshold).length;
    const expectedPendingInquiries = await Inquiry.countDocuments({
      businessId: bizA._id,
      status: { $in: [INQUIRY_STATUSES.NEW, INQUIRY_STATUSES.IN_PROGRESS] },
    });
    const completedSales = await Sale.find({
      businessId: bizA._id,
      status: SALE_STATUSES.COMPLETED,
    }).lean();
    const expectedSalesValue = completedSales.reduce((sum, s) => sum + s.total, 0);

    expect(d.activeProductCount).toBe(activeProducts.length);
    expect(d.totalUnitsInStock).toBe(expectedUnits);
    expect(d.lowStockCount).toBe(expectedLowStock);
    expect(d.pendingInquiryCount).toBe(expectedPendingInquiries);
    expect(d.financials.completedSalesCount).toBe(completedSales.length);
    expect(d.financials.totalCompletedSalesValue).toBeCloseTo(expectedSalesValue, 2);

    // Staff receives limited dashboard without financials
    const staffDash = await staffAgent.get('/api/v1/dashboard/summary');
    expect(staffDash.status).toBe(200);
    expect(staffDash.body.data.activeProductCount).toBe(activeProducts.length);
    expect(staffDash.body.data.financials).toBeUndefined();
  });

  it('full seed creates 3 businesses with exact product balance = sum(movements) consistency', async () => {
    const businesses = await Business.find({}).lean();
    expect(businesses).toHaveLength(3);

    const products = await Product.find({}).lean();
    for (const product of products) {
      const movements = await InventoryMovement.find({ productId: product._id }).lean();
      const sumChanges = movements.reduce((sum, m) => sum + m.quantityChange, 0);
      expect(product.quantity).toBe(sumChanges);
    }

    // Suspended Business C cannot log in
    const { res: suspendedRes } = await loginAs('admin@eldoretagro.test');
    expect(suspendedRes.status).toBe(403);
    expect(suspendedRes.body.error.code).toBe('WORKSPACE_SUSPENDED');
  });
});
