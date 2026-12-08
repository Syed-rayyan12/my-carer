import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { env } from './config/env.js';
import { requestLogger } from './middlewares/requestLogger.middleware.js';
import { publicPlansLimiter, rateLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler, notFound } from './middlewares/error.middleware.js';
import { router } from './routes/index.js';

import { stripeWebhook } from './modules/billing/billing.routes.js';

export const app = express();

app.set('trust proxy', env.TRUST_PROXY);
app.disable('x-powered-by');
app.use(requestLogger);
app.use(helmet());
app.use(
  cors({
    credentials: true,
    origin:
      env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
  }),
);
app.use(compression());
// Stripe signatures require the unparsed body; this endpoint authenticates with its signature.
app.post('/api/v1/stripe/webhook', express.raw({ type: 'application/json', limit: '1mb' }), stripeWebhook);
app.use('/api/v1/platform/uploads', express.json({ limit: '15mb' }));
app.use('/api/v1/care-seekers/me/photo', express.json({ limit: '6mb' }));
app.use('/api/v1/platform/admin/blog', express.json({ limit: '4mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(publicPlansLimiter, rateLimiter);
app.use('/api/v1', router);
app.use(notFound);
app.use(errorHandler);
