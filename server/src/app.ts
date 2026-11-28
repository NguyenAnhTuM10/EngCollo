// HTTP application: cross-cutting middleware + routes. Receives every dependency from outside,
// so tests can build it with fakes and no network.

import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';

import { LIMITS } from '../../shared/api.ts';

import type { Env } from './config/env.ts';
import { createFeedbackController } from './controllers/feedback.controller.ts';
import { createHealthController } from './controllers/health.controller.ts';
import { createReportController } from './controllers/report.controller.ts';
import { PayloadTooLargeError } from './domain/errors.ts';
import type { RateLimiter } from './infra/rate-limiter.ts';
import type { Logger } from './lib/logger.ts';
import { errorHandler } from './middleware/error-handler.ts';
import { rateLimit } from './middleware/rate-limit.ts';
import { healthRoutes, v1Routes } from './routes/index.ts';
import type { FeedbackService } from './services/feedback.service.ts';
import type { ReportService } from './services/report.service.ts';

export const API_VERSION = '1.0.0';
const MAX_BODY_BYTES = LIMITS.body;

export type AppDependencies = {
  env: Pick<Env, 'AI_MODEL' | 'ALLOWED_ORIGINS' | 'TRUST_PROXY'>;
  logger: Logger;
  rateLimiter: RateLimiter;
  feedbackService: FeedbackService;
  reportService: ReportService;
};

export function createApp(deps: AppDependencies) {
  const controllers = {
    health: createHealthController({ model: deps.env.AI_MODEL, version: API_VERSION }),
    feedback: createFeedbackController(deps.feedbackService),
    report: createReportController(deps.reportService),
  };

  const origins = deps.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  const app = new Hono();

  app.use('*', requestId());
  app.use('*', secureHeaders());
  app.use(
    '*',
    cors({
      origin: origins.includes('*') ? '*' : origins,
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type'],
    }),
  );
  app.use(
    '/v1/*',
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: () => {
        throw new PayloadTooLargeError();
      },
    }),
  );
  app.use('/v1/*', rateLimit(deps.rateLimiter, deps.env.TRUST_PROXY));

  app.route('/health', healthRoutes(controllers));
  app.route('/v1', v1Routes(controllers));

  app.notFound((c) => c.json({ error: 'not_found', message: 'No such endpoint.' }, 404));
  app.onError(errorHandler(deps.logger));
  return app;
}
