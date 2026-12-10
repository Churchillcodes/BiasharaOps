import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { Business } from '../src/models/Business.js';
import { User } from '../src/models/User.js';
import { Category } from '../src/models/Category.js';
import { Product } from '../src/models/Product.js';
import { Customer } from '../src/models/Customer.js';
import { InventoryMovement } from '../src/models/InventoryMovement.js';
import { ACCOUNT_TYPES, ROLES } from '../src/constants/roles.js';
import {
  BUSINESS_STATUSES,
  INQUIRY_STATUSES,
  MOVEMENT_TYPES,
  SALE_STATUSES,
} from '../src/constants/statuses.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from './setup.js';

const CSRF = { 'X-Requested-With': 'XMLHttpRequest' };

describe('Phase 4: Inquiries & Atomic Sales Workflow (TC-07, TC-08, TC-09, double completion)', () => {
  const app = createApp();
  let passwordHash;
  let bizA;
  let bizB;
  let prodA1;
  let prodA2;
  let custA;
  let custB;
  let prodB;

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

    const catA = await Category.create({ businessId: bizA._id, name: 'Timber' });
    const catB = await Category.create({ businessId: bizB._id, name: 'Cookware' });

    prodA1 = await Product.create({
      businessId: bizA._id,
      name: 'Cypress Plank 4x2',
      categoryId: catA._id,
      sellingPrice: 450,
      quantity: 10,
      reorderThreshold: 4,
    });
    prodA2 = await Product.create({
      businessId: bizA._id,
      name: 'Roofing Nails 1kg',
      categoryId: catA._id,
      sellingPrice: 250,
      quantity: 3,
      reorderThreshold: 2,
    });
    prodB = await Product.create({
      businessId: bizB._id,
      name: 'Sufuria',
      categoryId: catB._id,
      sellingPrice: 1200,
      quantity: 5,
      reorderThreshold: 2,
    });

    custA = await Customer.create({
      businessId: bizA._id,
      name: 'John Kariuki',
      phone: '0712555666',
    });
    custB = await Customer.create({
      businessId: bizB._id,
      name: 'Mary Akinyi',
      phone: '0733555666',
    });
  });

  async function loginAs(email) {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/login').set(CSRF).send({ email, password: 'Secret123!' });
    return agent;
  }

  it('TC-07 / TC-08: inquiry creation, conversion to draft, server price calculation, atomic completion & double-completion guard', async () => {
    const staffA = await loginAs('staffa@kiambu.test');

    const inqRes = await staffA
      .post('/api/v1/inquiries')
      .set(CSRF)
      .send({
        customerId: custA._id.toString(),
        productId: prodA1._id.toString(),
        description: 'Needs 4 cypress planks for roofing',
        source: 'whatsapp',
      });
    expect(inqRes.status).toBe(201);
    expect(inqRes.body.data.status).toBe(INQUIRY_STATUSES.NEW);
    const inquiryId = inqRes.body.data._id;

    // Convert inquiry -> draft sale (stock unchanged, inquiry not converted yet)
    const convertRes = await staffA.post(`/api/v1/inquiries/${inquiryId}/convert`).set(CSRF);
    expect(convertRes.status).toBe(201);
    expect(convertRes.body.data.status).toBe(SALE_STATUSES.DRAFT);
    expect(convertRes.body.data.total).toBe(450);

    const saleId = convertRes.body.data._id;

    // Second conversion of same inquiry rejected
    const secondConvert = await staffA.post(`/api/v1/inquiries/${inquiryId}/convert`).set(CSRF);
    expect(secondConvert.status).toBe(409);

    // Update draft to 4 planks (ignores any client price/total)
    const updateDraft = await staffA
      .patch(`/api/v1/sales/${saleId}`)
      .set(CSRF)
      .send({
        items: [{ productId: prodA1._id.toString(), quantity: 4, unitPrice: 1, total: 1 }],
      });
    expect(updateDraft.status).toBe(200);
    expect(updateDraft.body.data.total).toBe(1800);

    // Stock still 10 before completion
    expect((await Product.findById(prodA1._id)).quantity).toBe(10);

    // Complete sale
    const completeRes = await staffA.post(`/api/v1/sales/${saleId}/complete`).set(CSRF);
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.status).toBe(SALE_STATUSES.COMPLETED);
    expect(completeRes.body.data.total).toBe(1800);

    // Stock deducted to 6, movement recorded, inquiry marked converted
    expect((await Product.findById(prodA1._id)).quantity).toBe(6);
    const movements = await InventoryMovement.find({ referenceId: saleId }).lean();
    expect(movements).toHaveLength(1);
    expect(movements[0].type).toBe(MOVEMENT_TYPES.SALE);
    expect(movements[0].quantityChange).toBe(-4);
    expect(movements[0].balanceAfter).toBe(6);

    const updatedInq = await staffA.get(`/api/v1/inquiries/${inquiryId}`);
    expect(updatedInq.body.data.status).toBe(INQUIRY_STATUSES.CONVERTED);

    // Completing the same sale twice is rejected and deducts stock only once
    const doubleComplete = await staffA.post(`/api/v1/sales/${saleId}/complete`).set(CSRF);
    expect(doubleComplete.status).toBe(409);
    expect(doubleComplete.body.error.code).toBe('SALE_NOT_COMPLETABLE');
    expect((await Product.findById(prodA1._id)).quantity).toBe(6);
  });

  it('TC-09: insufficient stock aborts transaction completely (no partial deduction, sale stays draft)', async () => {
    const staffA = await loginAs('staffa@kiambu.test');

    // Line 1 has enough stock (2 <= 10), Line 2 exceeds stock (5 > 3)
    const draftRes = await staffA
      .post('/api/v1/sales')
      .set(CSRF)
      .send({
        items: [
          { productId: prodA1._id.toString(), quantity: 2 },
          { productId: prodA2._id.toString(), quantity: 5 },
        ],
      });
    expect(draftRes.status).toBe(201);
    const saleId = draftRes.body.data._id;

    const completeFail = await staffA.post(`/api/v1/sales/${saleId}/complete`).set(CSRF);
    expect(completeFail.status).toBe(422);
    expect(completeFail.body.error.code).toBe('INSUFFICIENT_STOCK');
    expect(completeFail.body.error.message).toContain('Roofing Nails');

    // Transaction rolled back: neither product deducted, no movement created, sale remains draft
    expect((await Product.findById(prodA1._id)).quantity).toBe(10);
    expect((await Product.findById(prodA2._id)).quantity).toBe(3);
    expect(await InventoryMovement.countDocuments({ referenceId: saleId })).toBe(0);

    const checkSale = await staffA.get(`/api/v1/sales/${saleId}`);
    expect(checkSale.body.data.status).toBe(SALE_STATUSES.DRAFT);
  });

  it('TC-14 (extended): rejects cross-tenant customer/product references in inquiries and sales', async () => {
    const staffA = await loginAs('staffa@kiambu.test');

    const badInqCust = await staffA
      .post('/api/v1/inquiries')
      .set(CSRF)
      .send({
        customerId: custB._id.toString(),
        description: 'Cross tenant customer test',
        source: 'phone',
      });
    expect(badInqCust.status).toBe(404);

    const badInqProd = await staffA
      .post('/api/v1/inquiries')
      .set(CSRF)
      .send({
        customerId: custA._id.toString(),
        productId: prodB._id.toString(),
        description: 'Cross tenant product test',
        source: 'phone',
      });
    expect(badInqProd.status).toBe(404);

    const badSaleProd = await staffA
      .post('/api/v1/sales')
      .set(CSRF)
      .send({
        items: [{ productId: prodB._id.toString(), quantity: 1 }],
      });
    expect(badSaleProd.status).toBe(404);
  });
});
