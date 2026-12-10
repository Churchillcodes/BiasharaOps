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

  app.use('/api/v1', (_req, _res, next) => {
    next(new ApiError(404, 'NOT_FOUND', 'Endpoint not found'));
  });

  app.use(errorHandler);

  return app;
}
