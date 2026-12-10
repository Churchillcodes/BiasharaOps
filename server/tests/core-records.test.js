import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { Business } from '../src/models/Business.js';
import { User } from '../src/models/User.js';
import { ACCOUNT_TYPES, ROLES } from '../src/constants/roles.js';
import { BUSINESS_STATUSES, MOVEMENT_TYPES } from '../src/constants/statuses.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from './setup.js';

const CSRF = { 'X-Requested-With': 'XMLHttpRequest' };

describe('Phase 3: Core Records & Tenant Isolation (TC-03, TC-04, TC-05, TC-06, TC-13, TC-14)', () => {
  const app = createApp();
  let passwordHash;
  let bizA;
  let bizB;

  beforeAll(async () => {
    await connectTestDb();
    passwordHash = await bcrypt.hash('Secret123!', 10);
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();

    bizA = await Business.create({
      name: 'Kiambu Hardware',
      type: 'Hardware',
      email: 'a@kiambu.test',
      phone: '0712000111',
      status: BUSINESS_STATUSES.ACTIVE,
    });
    bizB = await Business.create({
      name: 'Kisumu Kitchenware',
      type: 'Homeware',
      email: 'b@kisumu.test',
      phone: '0722000111',
      status: BUSINESS_STATUSES.ACTIVE,
    });

    await User.create([
      {
        fullName: 'Admin A',
        email: 'admina@kiambu.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.BUSINESS_ADMIN,
        businessId: bizA._id,
      },
      {
        fullName: 'Staff A',
        email: 'staffa@kiambu.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.STAFF,
        businessId: bizA._id,
      },
      {
        fullName: 'Admin B',
        email: 'adminb@kisumu.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.BUSINESS_ADMIN,
        businessId: bizB._id,
      },
    ]);
  });

  async function loginAs(email) {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email, password: 'Secret123!' });
    return agent;
  }

  it('TC-03 / TC-04 / TC-05 / TC-06: customer CRUD, product with opening stock, stock-in, adjustment, low-stock', async () => {
    const adminA = await loginAs('admina@kiambu.test');
    const staffA = await loginAs('staffa@kiambu.test');

    // Customer CRUD + search
    const custRes = await staffA
      .post('/api/v1/customers')
      .set(CSRF)
      .send({ name: 'Peter Kamau', phone: '0712 111 222', businessId: bizB._id.toString() });
    expect(custRes.status).toBe(201);
    expect(custRes.body.data.businessId).toBe(bizA._id.toString());

    const searchCust = await staffA.get('/api/v1/customers?search=Kamau');
    expect(searchCust.status).toBe(200);
    expect(searchCust.body.data).toHaveLength(1);

    // Category + Product with opening stock (staff blocked from products:manage)
    const staffBlocked = await staffA
      .post('/api/v1/categories')
      .set(CSRF)
      .send({ name: 'Cement' });
    expect(staffBlocked.status).toBe(403);

    const catRes = await adminA
      .post('/api/v1/categories')
      .set(CSRF)
      .send({ name: 'Cement & Masonry' });
    expect(catRes.status).toBe(201);

    const prodRes = await adminA
      .post('/api/v1/products')
      .set(CSRF)
      .send({
        name: 'Bamburi Cement 50kg',
        sku: 'CEM-50',
        categoryId: catRes.body.data._id,
        sellingPrice: 820,
        openingStock: 10,
        reorderThreshold: 8,
      });
    expect(prodRes.status).toBe(201);
    expect(prodRes.body.data.quantity).toBe(10);

    const prodId = prodRes.body.data._id;

    // Stock-in +5 -> 15
    const stockIn = await adminA
      .post('/api/v1/inventory/movements')
      .set(CSRF)
      .send({ productId: prodId, type: MOVEMENT_TYPES.STOCK_IN, quantityChange: 5, note: 'Supplier delivery' });
    expect(stockIn.status).toBe(201);
    expect(stockIn.body.data.product.quantity).toBe(15);

    // Adjustment without note rejected
    const adjNoNote = await adminA
      .post('/api/v1/inventory/movements')
      .set(CSRF)
      .send({ productId: prodId, type: MOVEMENT_TYPES.ADJUSTMENT, quantityChange: -8 });
    expect(adjNoNote.status).toBe(400);

    // Negative balance rejected
    const adjOver = await adminA
      .post('/api/v1/inventory/movements')
      .set(CSRF)
      .send({ productId: prodId, type: MOVEMENT_TYPES.ADJUSTMENT, quantityChange: -20, note: 'Audit' });
    expect(adjOver.status).toBe(422);

    // Valid adjustment -8 -> 7 (below threshold 8)
    const adjOk = await adminA
      .post('/api/v1/inventory/movements')
      .set(CSRF)
      .send({ productId: prodId, type: MOVEMENT_TYPES.ADJUSTMENT, quantityChange: -8, note: 'Damaged bags' });
    expect(adjOk.status).toBe(201);
    expect(adjOk.body.data.product.quantity).toBe(7);

    // Low stock lists product (7 <= 8)
    const lowStock = await staffA.get('/api/v1/inventory/low-stock');
    expect(lowStock.status).toBe(200);
    expect(lowStock.body.data).toHaveLength(1);
    expect(lowStock.body.data[0]._id).toBe(prodId);

    // Movement history has 3 movements (opening, stock_in, adjustment)
    const movements = await staffA.get(`/api/v1/inventory/movements?productId=${prodId}`);
    expect(movements.status).toBe(200);
    expect(movements.body.data).toHaveLength(3);
  });

  it('TC-13 / TC-14: blocks cross-tenant reads, updates, and cross-tenant category references', async () => {
    const adminA = await loginAs('admina@kiambu.test');
    const adminB = await loginAs('adminb@kisumu.test');

    const catB = await adminB.post('/api/v1/categories').set(CSRF).send({ name: 'Cookware' });
    const custB = await adminB
      .post('/api/v1/customers')
      .set(CSRF)
      .send({ name: 'Amina Otieno', phone: '0733444555' });
    const prodB = await adminB
      .post('/api/v1/products')
      .set(CSRF)
      .send({
        name: 'Sufuria Set',
        categoryId: catB.body.data._id,
        sellingPrice: 2500,
        openingStock: 5,
      });

    // Business A cannot list, search, or fetch Business B records
    const listCustA = await adminA.get('/api/v1/customers?search=Amina');
    expect(listCustA.body.data).toHaveLength(0);
    expect((await adminA.get(`/api/v1/customers/${custB.body.data._id}`)).status).toBe(404);
    expect((await adminA.get(`/api/v1/products/${prodB.body.data._id}`)).status).toBe(404);

    // Business A cannot update Business B records
    const patchCust = await adminA
      .patch(`/api/v1/customers/${custB.body.data._id}`)
      .set(CSRF)
      .send({ name: 'Hijacked' });
    expect(patchCust.status).toBe(404);

    // Business A cannot create a product referencing Business B category
    const crossRefProd = await adminA
      .post('/api/v1/products')
      .set(CSRF)
      .send({
        name: 'Cross Ref Item',
        categoryId: catB.body.data._id,
        sellingPrice: 100,
      });
    expect(crossRefProd.status).toBe(404);
  });
});
