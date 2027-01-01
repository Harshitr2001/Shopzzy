import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { handleError, handleNotFound } from './middleware/errors.js';
import { accountRoutes } from './routes/account.js';
import { adminRoutes } from './routes/admin.js';
import { orderRoutes } from './routes/orders.js';
import { productRoutes } from './routes/products.js';

export const createApp = () => {
  const app = express();

  if (config.isProduction) app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.frontendUrl }));
  app.use(express.json({ limit: '100kb' }));

  if (config.storage.mode === 'local') {
    app.use('/uploads', express.static(config.storage.directory));
  }

  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1', accountRoutes, productRoutes, orderRoutes);

  app.use(handleNotFound);
  app.use(handleError);

  return app;
};
