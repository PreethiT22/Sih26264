import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { healthRouter } from './modules/health/health.router.js';
import { authRouter } from './modules/auth/auth.router.js';
import { institutionsRouter } from './modules/institutions/institutions.router.js';
import { casesRouter } from './modules/cases/cases.router.js';
import { relationshipsRouter } from './modules/relationships/relationships.router.js';
import { coordinationRouter } from './modules/coordination/coordination.router.js';
import { evidenceRouter } from './modules/evidence/evidence.router.js';
import { auditRouter } from './modules/audit/audit.router.js';
import { dashboardRouter } from './modules/dashboard/dashboard.router.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false // Allows local React development
    })
  );

  app.use(
    cors({
      origin: config.CORS_ORIGIN,
      credentials: true,
      exposedHeaders: ['X-Request-Id']
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(requestIdMiddleware);

  // Mount API modules
  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/institutions', institutionsRouter);
  app.use('/api/cases', casesRouter);
  app.use('/api/relationships', relationshipsRouter);
  app.use('/api/coordination', coordinationRouter);
  app.use('/api/evidence', evidenceRouter);
  app.use('/api/audit', auditRouter);
  app.use('/api/dashboard', dashboardRouter);

  // Fallback handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
