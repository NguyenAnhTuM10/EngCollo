// Route table: which URL goes to which controller method. Versioned under /v1 so a future
// breaking change can live at /v2 while older app builds keep working.

import { Hono } from 'hono';

import type { createFeedbackController } from '../controllers/feedback.controller.ts';
import type { createHealthController } from '../controllers/health.controller.ts';
import type { createReportController } from '../controllers/report.controller.ts';

export type Controllers = {
  health: ReturnType<typeof createHealthController>;
  feedback: ReturnType<typeof createFeedbackController>;
  report: ReturnType<typeof createReportController>;
};

export function healthRoutes(controllers: Controllers) {
  return new Hono().get('/', (c) => controllers.health.show(c));
}

export function v1Routes(controllers: Controllers) {
  return new Hono()
    .post('/feedback', (c) => controllers.feedback.create(c))
    .post('/reports', (c) => controllers.report.create(c));
}
