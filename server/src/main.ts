// Composition root: the only file that chooses concrete implementations and starts the server.
// To change vendor, storage or rate limiting, change the wiring here, not the layers.

import { serve } from '@hono/node-server';

import { createApp } from './app.ts';
import { loadEnv } from './config/env.ts';
import { createMemoryRateLimiter } from './infra/rate-limiter.ts';
import { createLogger } from './lib/logger.ts';
import { createClaudeProvider } from './providers/llm/claude.provider.ts';
import { createLogReportRepository } from './repositories/log-report.repository.ts';
import { createFeedbackService } from './services/feedback.service.ts';
import { createReportService } from './services/report.service.ts';

const env = loadEnv();
const logger = createLogger(env.LOG_LEVEL);

const app = createApp({
  env,
  logger,
  rateLimiter: createMemoryRateLimiter({ limit: env.RATE_LIMIT_PER_10_MIN, windowMs: 10 * 60_000 }),
  feedbackService: createFeedbackService({ llm: createClaudeProvider({ model: env.AI_MODEL }), logger }),
  reportService: createReportService({ repository: createLogReportRepository(logger.warn) }),
});

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info('server.started', { url: `http://localhost:${info.port}`, model: env.AI_MODEL });
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    logger.info('server.stopping', { signal });
    server.close(() => process.exit(0));
  });
}
