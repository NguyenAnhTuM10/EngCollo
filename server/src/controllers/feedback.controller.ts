// HTTP adapter for the feedback use case: validate input, call the service, return JSON.

import type { Context } from 'hono';

import { FeedbackRequestSchema } from '../schemas/feedback-request.schema.ts';
import type { FeedbackService } from '../services/feedback.service.ts';
import { parseBody } from './http.ts';

export function createFeedbackController(service: FeedbackService) {
  return {
    async create(c: Context) {
      const request = await parseBody(c, FeedbackRequestSchema);
      const feedback = await service.give(request);
      return c.json(feedback, 200);
    },
  };
}
