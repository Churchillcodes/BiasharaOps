import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createApp } from '../src/app.js';
import { Business } from '../src/models/Business.js';
import { User } from '../src/models/User.js';
import { ACCOUNT_TYPES, ROLES } from '../src/constants/roles.js';
import { PERMISSIONS } from '../src/constants/permissions.js';
import { BUSINESS_STATUSES } from '../src/constants/statuses.js';
import { authenticate } from '../src/middleware/authenticate.js';
import { resolveBusiness } from '../src/middleware/resolveBusiness.js';
import { authorize } from '../src/middleware/authorize.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from './setup.js';

const CSRF = { 'X-Requested-With': 'XMLHttpRequest' };

describe('Phase 1: Identity, RBAC & Suspension (TC-01, TC-02, TC-15, TC-16, TC-17)', () => {
  const app = createApp();
  let businessA;
  let suspendedBiz;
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

    businessA = await Business.create({
      name: 'Kiambu Hardware',
      type: 'Hardware',
      email: 'info@kiambu.test',
      phone: '0712345678',
      status: BUSINESS_STATUSES.ACTIVE,
    });

    suspendedBiz = await Business.create({
      name: 'Eldoret Traders',
      type: 'Retail',
      email: 'info@eldoret.test',
      phone: '0722334455',
      status: BUSINESS_STATUSES.SUSPENDED,
    });

    await User.create([
      {
        fullName: 'Platform Admin',
        email: 'platform@boms.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.PLATFORM,
        role: ROLES.PLATFORM_ADMIN,
        businessId: null,
        isActive: true,
      },
      {
        fullName: 'Business Admin',
        email: 'admin@kiambu.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.BUSINESS_ADMIN,
        businessId: businessA._id,
        isActive: true,
      },
      {
        fullName: 'Staff User',
        email: 'staff@kiambu.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.STAFF,
        businessId: businessA._id,
        isActive: true,
      },
      {
        fullName: 'Inactive Staff',
        email: 'inactive@kiambu.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.STAFF,
        businessId: businessA._id,
        isActive: false,
      },
      {
        fullName: 'Suspended Biz Admin',
        email: 'admin@eldoret.test',
        passwordHash,
        accountType: ACCOUNT_TYPES.BUSINESS,
        role: ROLES.BUSINESS_ADMIN,
        businessId: suspendedBiz._id,
        isActive: true,
      },
    ]);
  });

  it('TC-01: valid login sets httpOnly cookie, /auth/me returns user without passwordHash, invalid/inactive return generic error', async () => {
    const agent = request.agent(app);

    const badEmail = await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'nobody@boms.test', password: 'Secret123!' });
    expect(badEmail.status).toBe(401);
    expect(badEmail.body.error.message).toBe('Invalid email or password');

    const badPass = await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'admin@kiambu.test', password: 'WrongPassword!' });
    expect(badPass.status).toBe(401);
    expect(badPass.body.error.message).toBe('Invalid email or password');

    const inactive = await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'inactive@kiambu.test', password: 'Secret123!' });
    expect(inactive.status).toBe(401);
    expect(inactive.body.error.message).toBe('Invalid email or password');

    const ok = await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'admin@kiambu.test', password: 'Secret123!' });
    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(ok.body.data.user.email).toBe('admin@kiambu.test');
    expect(ok.body.data.user.passwordHash).toBeUndefined();
    expect(ok.headers['set-cookie']?.[0]).toContain('HttpOnly');

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.business.name).toBe('Kiambu Hardware');

    const logoutRes = await agent.post('/api/v1/auth/logout').set(CSRF);
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/v1/auth/me');
    expect(meAfterLogout.status).toBe(401);
  });

  it('rejects mutating requests missing CSRF header', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@kiambu.test', password: 'Secret123!' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_REQUIRED');
  });

  it('TC-02 / TC-15 / TC-16: enforces platform vs business isolation and role permissions on middleware', async () => {
    const probeApp = express();
    probeApp.use(express.json());
    probeApp.use(cookieParser());
    probeApp.use('/api/v1/auth', (await import('../src/modules/auth/auth.routes.js')).default);
    probeApp.get(
      '/api/v1/probe/platform',
      authenticate,
      authorize(PERMISSIONS.PLATFORM_MANAGE),
      (_req, res) => res.json({ ok: true })
    );
    probeApp.get(
      '/api/v1/probe/business-admin',
      authenticate,
      resolveBusiness,
      authorize(PERMISSIONS.USERS_MANAGE),
      (_req, res) => res.json({ ok: true })
    );
    probeApp.get(
      '/api/v1/probe/business-staff',
      authenticate,
      resolveBusiness,
      authorize(PERMISSIONS.CUSTOMERS_MANAGE),
      (_req, res) => res.json({ ok: true })
    );
    probeApp.use(errorHandler);

    const staffAgent = request.agent(probeApp);
    await staffAgent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'staff@kiambu.test', password: 'Secret123!' });

    expect((await staffAgent.get('/api/v1/probe/business-staff')).status).toBe(200);
    expect((await staffAgent.get('/api/v1/probe/business-admin')).status).toBe(403);
    expect((await staffAgent.get('/api/v1/probe/platform')).status).toBe(403);

    const bizAdminAgent = request.agent(probeApp);
    await bizAdminAgent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'admin@kiambu.test', password: 'Secret123!' });

    expect((await bizAdminAgent.get('/api/v1/probe/business-admin')).status).toBe(200);
    expect((await bizAdminAgent.get('/api/v1/probe/platform')).status).toBe(403);

    const platformAgent = request.agent(probeApp);
    await platformAgent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'platform@boms.test', password: 'Secret123!' });

    expect((await platformAgent.get('/api/v1/probe/platform')).status).toBe(200);
    expect((await platformAgent.get('/api/v1/probe/business-staff')).status).toBe(403);
  });

  it('TC-17: suspended business denies login and invalidates existing session on next request', async () => {
    const suspendedLogin = await request(app)
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'admin@eldoret.test', password: 'Secret123!' });
    expect(suspendedLogin.status).toBe(403);
    expect(suspendedLogin.body.error.code).toBe('WORKSPACE_SUSPENDED');

    const agent = request.agent(app);
    const activeLogin = await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'admin@kiambu.test', password: 'Secret123!' });
    expect(activeLogin.status).toBe(200);

    await Business.findByIdAndUpdate(businessA._id, { status: BUSINESS_STATUSES.SUSPENDED });

    const nextMe = await agent.get('/api/v1/auth/me');
    expect(nextMe.status).toBe(403);
    expect(nextMe.body.error.code).toBe('WORKSPACE_SUSPENDED');
  });
});
