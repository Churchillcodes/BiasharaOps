import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { getDbStatus } from './config/db.js';
import { ApiError } from './utils/ApiError.js';
import { sendSuccess } from './utils/response.js';
import { csrfGuard } from './middleware/csrfGuard.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import platformRoutes from './modules/platform/platform.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import customersRoutes from './modules/customers/customers.routes.js';
import categoriesRoutes from './modules/products/categories.routes.js';
import productsRoutes from './modules/products/products.routes.js';
import inventoryRoutes from './modules/inventory/inventory.routes.js';
import inquiriesRoutes from './modules/inquiries/inquiries.routes.js';
import salesRoutes from './modules/sales/sales.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import businessesRoutes from './modules/businesses/businesses.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use('/api/v1', csrfGuard);

  app.get('/api/v1/health', (_req, res) => {
    return sendSuccess(res, {
      status: 'ok',
      environment: env.NODE_ENV,
      database: getDbStatus(),
    });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/platform', platformRoutes);
  app.use('/api/v1/users', usersRoutes);
  app.use('/api/v1/customers', customersRoutes);
  app.use('/api/v1/categories', categoriesRoutes);
  app.use('/api/v1/products', productsRoutes);
  app.use('/api/v1/inventory', inventoryRoutes);
  app.use('/api/v1/inquiries', inquiriesRoutes);
  app.use('/api/v1/sales', salesRoutes);
  app.use('/api/v1/dashboard', dashboardRoutes);
  app.use('/api/v1/reports', reportsRoutes);
  app.use('/api/v1/settings', businessesRoutes);

  app.use('/api/v1', (_req, _res, next) => {
    next(new ApiError(404, 'NOT_FOUND', 'Endpoint not found'));
  });

  app.use(errorHandler);

  return app;
}
