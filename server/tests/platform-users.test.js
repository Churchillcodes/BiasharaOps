import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { Business } from '../src/models/Business.js';
import { User } from '../src/models/User.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { ACCOUNT_TYPES, ROLES } from '../src/constants/roles.js';
import { BUSINESS_STATUSES } from '../src/constants/statuses.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from './setup.js';

const CSRF = { 'X-Requested-With': 'XMLHttpRequest' };

describe('Phase 2: Platform Admin & Staff Management (TC-11, TC-12, TC-18)', () => {
  const app = createApp();
  let passwordHash;

  beforeAll(async () => {
    await connectTestDb();
    passwordHash = await bcrypt.hash('Secret123!', 10);
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    await User.create({
      fullName: 'Platform Operator',
      email: 'platform@boms.test',
      passwordHash,
      accountType: ACCOUNT_TYPES.PLATFORM,
      role: ROLES.PLATFORM_ADMIN,
      businessId: null,
      isActive: true,
    });
  });

  it('TC-11 / TC-12 / TC-18: registers business, enforces initial admin rules, activates, and records audit logs', async () => {
    const platformAgent = request.agent(app);
    await platformAgent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'platform@boms.test', password: 'Secret123!' });

    const createBiz = await platformAgent
      .post('/api/v1/platform/businesses')
      .set(CSRF)
      .send({
        name: 'Nyeri Timber Yard',
        type: 'Building Supplies',
        email: 'owner@nyeritimber.test',
        phone: '0711 222 333',
      });
    expect(createBiz.status).toBe(201);
    expect(createBiz.body.data.status).toBe(BUSINESS_STATUSES.ONBOARDING);

    const bizId = createBiz.body.data._id;

    // Cannot activate before creating initial admin
    const earlyActivate = await platformAgent
      .patch(`/api/v1/platform/businesses/${bizId}/status`)
      .set(CSRF)
      .send({ status: BUSINESS_STATUSES.ACTIVE });
    expect(earlyActivate.status).toBe(400);

    const createAdmin = await platformAgent
      .post(`/api/v1/platform/businesses/${bizId}/admin`)
      .set(CSRF)
      .send({
        fullName: 'Samuel Mwangi',
        email: 'owner@nyeritimber.test',
        password: 'TempPassword123!',
      });
    expect(createAdmin.status).toBe(201);
    expect(createAdmin.body.data.role).toBe(ROLES.BUSINESS_ADMIN);
    expect(createAdmin.body.data.businessId).toBe(bizId);
    expect(createAdmin.body.data.passwordHash).toBeUndefined();

    // Only one initial admin allowed
    const duplicateAdmin = await platformAgent
      .post(`/api/v1/platform/businesses/${bizId}/admin`)
      .set(CSRF)
      .send({
        fullName: 'Another Admin',
        email: 'second@nyeritimber.test',
        password: 'TempPassword123!',
      });
    expect(duplicateAdmin.status).toBe(409);
    expect(duplicateAdmin.body.error.code).toBe('ADMIN_ALREADY_EXISTS');

    const activateBiz = await platformAgent
      .patch(`/api/v1/platform/businesses/${bizId}/status`)
      .set(CSRF)
      .send({ status: BUSINESS_STATUSES.ACTIVE });
    expect(activateBiz.status).toBe(200);
    expect(activateBiz.body.data.status).toBe(BUSINESS_STATUSES.ACTIVE);

    const summary = await platformAgent.get('/api/v1/platform/summary');
    expect(summary.status).toBe(200);
    expect(summary.body.data.counts.active).toBe(1);

    const logs = await AuditLog.find({ businessId: bizId }).lean();
    const actions = logs.map((l) => l.action);
    expect(actions).toContain('BUSINESS_CREATED');
    expect(actions).toContain('INITIAL_ADMIN_CREATED');
    expect(actions).toContain('BUSINESS_STATUS_CHANGED');
  });

  it('allows Business Admin to create and toggle staff, blocks self-deactivation and cross-tenant access', async () => {
    const bizA = await Business.create({
      name: 'Business A',
      type: 'Retail',
      email: 'a@test.ke',
      phone: '0700111222',
      status: BUSINESS_STATUSES.ACTIVE,
    });
    const bizB = await Business.create({
      name: 'Business B',
      type: 'Retail',
      email: 'b@test.ke',
      phone: '0700333444',
      status: BUSINESS_STATUSES.ACTIVE,
    });

    const adminA = await User.create({
      fullName: 'Admin A',
      email: 'admina@test.ke',
      passwordHash,
      accountType: ACCOUNT_TYPES.BUSINESS,
      role: ROLES.BUSINESS_ADMIN,
      businessId: bizA._id,
    });
    const staffB = await User.create({
      fullName: 'Staff B',
      email: 'staffb@test.ke',
      passwordHash,
      accountType: ACCOUNT_TYPES.BUSINESS,
      role: ROLES.STAFF,
      businessId: bizB._id,
    });

    const adminAgent = request.agent(app);
    await adminAgent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'admina@test.ke', password: 'Secret123!' });

    // Create staff (ignores any client-supplied businessId/role)
    const created = await adminAgent
      .post('/api/v1/users')
      .set(CSRF)
      .send({
        fullName: 'Faith Njeri',
        email: 'faith@test.ke',
        password: 'StaffPassword123!',
        businessId: bizB._id.toString(),
        role: ROLES.PLATFORM_ADMIN,
      });
    expect(created.status).toBe(201);
    expect(created.body.data.role).toBe(ROLES.STAFF);
    expect(created.body.data.businessId).toBe(bizA._id.toString());

    // Cannot deactivate self
    const selfDeactivate = await adminAgent
      .patch(`/api/v1/users/${adminA._id}/status`)
      .set(CSRF)
      .send({ isActive: false });
    expect(selfDeactivate.status).toBe(400);
    expect(selfDeactivate.body.error.code).toBe('CANNOT_DEACTIVATE_SELF');

    // Cannot access Business B staff (404, not 403)
    const crossTenantUser = await adminAgent.get(`/api/v1/users/${staffB._id}`);
    expect(crossTenantUser.status).toBe(404);

    // Business Admin blocked from /platform/businesses
    const platformAttempt = await adminAgent.get('/api/v1/platform/businesses');
    expect(platformAttempt.status).toBe(403);
  });
});
