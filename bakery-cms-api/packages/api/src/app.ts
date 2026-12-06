/**
 * Express application setup
 * Configures middleware and routes
 */

import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import passport from 'passport';
import path from 'path';
import { getAppConfig } from './config/app';
import { getEnvConfig } from './config/env';
import { getLogger } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { rateLimiter } from './middleware/rate-limiter';
import { createProductsRouter } from './modules/products/routes';
import { createOrdersRouter } from './modules/orders/routes';
import { createPaymentsRouter } from './modules/payments/routes';
import { createAuthRouter } from './modules/auth/routes';
import { createStockRouter } from './modules/stock/routes';
import { createFilesRouter } from './modules/files/routes';
import { createSettingsRouter } from './modules/settings/routes';

/**
 * Create and configure Express application
 * Pure function that returns configured Express app
 */
export const createApp = (): Express => {
  const app = express();
  const config = getAppConfig();
  const logger = getLogger();
  
  // Security middleware
  app.use(helmet());
  
  // CORS middleware
  // CORS_ORIGIN may list several origins separated by commas
  const corsOrigins = config.corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(cors({
    origin: corsOrigins.length > 1 ? corsOrigins : corsOrigins[0],
    credentials: true,
  }));
  
  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Session middleware for OAuth
  app.use(session({
    secret: process.env['SESSION_SECRET'] || 'your-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env['NODE_ENV'] === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }) as any);

  // Passport middleware
  app.use(passport.initialize() as any);
  app.use(passport.session() as any);
  
  // Rate limiting
  app.use(rateLimiter as any);
  
  // Request logging middleware
  app.use((req, _res, next) => {
    logger.http(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    next();
  });
  
  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // Static file serving for uploaded files
  // Canonical path: /upload
  // Backward compatibility path: /uploads
  const envConfig = getEnvConfig();
  const uploadPath = path.resolve(envConfig.UPLOAD_DIR);
  const legacyUploadsPath = path.resolve(path.dirname(uploadPath), 'uploads');
  const staticOptions = {
    maxAge: '1y', // Cache for 1 year since files are immutable (unique names)
    etag: true,
    lastModified: true,
  };
  app.use('/upload', express.static(uploadPath, staticOptions));
  app.use('/uploads', express.static(uploadPath, staticOptions));

  if (legacyUploadsPath !== uploadPath) {
    app.use('/upload', express.static(legacyUploadsPath, staticOptions));
    app.use('/uploads', express.static(legacyUploadsPath, staticOptions));
  }

  // Get API base path with version
  const apiBasePath = `${config.apiPrefix}/${config.apiVersion}`;
  
  // API routes with version prefix
  app.use(`${apiBasePath}/auth`, createAuthRouter());
  app.use(`${apiBasePath}/products`, createProductsRouter());
  app.use(`${apiBasePath}/orders`, createOrdersRouter());
  app.use(`${apiBasePath}/payments`, createPaymentsRouter());
  app.use(`${apiBasePath}/stock`, createStockRouter());
  app.use(`${apiBasePath}/files`, createFilesRouter());
  app.use(`${apiBasePath}/settings`, createSettingsRouter());
  
  // 404 handler
  app.use(notFoundHandler);
  
  // Global error handler (must be last)
  app.use(errorHandler);
  
  return app;
};
