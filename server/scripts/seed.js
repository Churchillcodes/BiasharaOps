import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDb } from '../src/config/db.js';
import { Business } from '../src/models/Business.js';
import { User } from '../src/models/User.js';
import { ACCOUNT_TYPES, ROLES } from '../src/constants/roles.js';
import { BUSINESS_STATUSES } from '../src/constants/statuses.js';
import { logger } from '../src/utils/logger.js';

// Demo-only password shared by seeded accounts.
const DEMO_PASSWORD = 'DemoPassword123!';

async function seed() {
  const reset = process.argv.includes('--reset');
  await connectDb(env.MONGODB_URI);

  if (reset) {
    await Promise.all([Business.deleteMany({}), User.deleteMany({})]);
    logger.info('Cleared existing collections');
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await User.findOneAndUpdate(
    { email: 'platform@boms.test' },
    {
      fullName: 'Platform Operator',
      email: 'platform@boms.test',
      passwordHash,
      accountType: ACCOUNT_TYPES.PLATFORM,
      role: ROLES.PLATFORM_ADMIN,
      businessId: null,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  let businessA = await Business.findOne({ email: 'admin@kiambuhardware.test' });
  if (!businessA) {
    businessA = await Business.create({
      name: 'Kiambu Hardware & Supplies',
      type: 'Hardware & Building Supplies',
      email: 'admin@kiambuhardware.test',
      phone: '0712 345 678',
      status: BUSINESS_STATUSES.ACTIVE,
    });
  }

  await User.findOneAndUpdate(
    { email: 'admin@kiambuhardware.test' },
    {
      fullName: 'Grace Wanjiku',
      email: 'admin@kiambuhardware.test',
      passwordHash,
      accountType: ACCOUNT_TYPES.BUSINESS,
      role: ROLES.BUSINESS_ADMIN,
      businessId: businessA._id,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  logger.info('Seed completed');
  logger.info(`Demo credentials (demo-only, password: ${DEMO_PASSWORD})`);
  logger.info('  Platform Admin: platform@boms.test');
  logger.info('  Business A Admin: admin@kiambuhardware.test');

  await mongoose.disconnect();
}

seed().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
