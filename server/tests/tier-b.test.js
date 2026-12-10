import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { DEMO_PASSWORD, seedDatabase } from '../scripts/seed.js';
import { connectTestDb, clearTestDb, disconnectTestDb } from './setup.js';

const CSRF = { 'X-Requested-With': 'XMLHttpRequest' };

describe('Phase 6 (Tier B): Reports, Audit Logs & Settings', () => {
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
    await agent
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email, password: DEMO_PASSWORD });
    return agent;
  }

  it('allows Business Admin to view reports and update settings, while blocking Staff', async () => {
    const adminA = await loginAs('admin@kiambuhardware.test');
    const staffA = await loginAs('kamau@kiambuhardware.test');

    expect((await staffA.get('/api/v1/reports/sales')).status).toBe(403);
    expect((await staffA.get('/api/v1/reports/inventory')).status).toBe(403);
    expect((await staffA.get('/api/v1/settings')).status).toBe(403);

    const salesReport = await adminA.get('/api/v1/reports/sales');
    expect(salesReport.status).toBe(200);
    expect(salesReport.body.data.count).toBe(8);
    expect(salesReport.body.data.topProducts.length).toBeGreaterThan(0);

    const invReport = await adminA.get('/api/v1/reports/inventory');
    expect(invReport.status).toBe(200);
    expect(invReport.body.data.activeProductCount).toBe(19);
    expect(invReport.body.data.movementsSummary.length).toBeGreaterThan(0);

    const updatedSettings = await adminA
      .patch('/api/v1/settings')
      .set(CSRF)
      .send({ phone: '0712 999 000' });
    expect(updatedSettings.status).toBe(200);
    expect(updatedSettings.body.data.phone).toBe('0712 999 000');
  });

  it('allows Platform Admin to list audit logs and blocks Business Admin', async () => {
    const platform = await loginAs('platform@boms.test');
    const adminA = await loginAs('admin@kiambuhardware.test');

    expect((await adminA.get('/api/v1/platform/audit-logs')).status).toBe(403);

    const logsRes = await platform.get('/api/v1/platform/audit-logs');
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.data.length).toBeGreaterThan(0);
  });
});
