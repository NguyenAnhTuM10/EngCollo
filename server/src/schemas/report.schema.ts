// Transport contract for POST /v1/reports: a learner flags an AI answer as wrong or inappropriate
// (Google Play's AI-generated content policy requires in-app reporting).

import { z } from 'zod';

export const ReportReasonSchema = z.enum(['incorrect', 'inappropriate', 'other']);

export const ReportRequestSchema = z.object({
  lessonId: z.string().max(40),
  kind: z.enum(['answer', 'combine', 'recall']),
  reason: ReportReasonSchema,
  /** The AI text being reported, so it can be reviewed. Never the learner's own answer. */
  aiText: z.string().trim().min(1).max(4000),
  note: z.string().trim().max(500).optional(),
  appVersion: z.string().max(20).optional(),
});

export type ReportRequest = z.infer<typeof ReportRequestSchema>;
