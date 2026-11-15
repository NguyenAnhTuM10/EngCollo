// Transport contract for POST /v1/reports: a learner flags an AI answer as wrong or inappropriate
// (Google Play's AI-generated content policy requires in-app reporting).

import { z } from 'zod';

import { FEEDBACK_KINDS, LIMITS, REPORT_REASONS, type Expect, type ReportRequest as SharedReportRequest, type Same } from '../../../shared/api.ts';

export const ReportReasonSchema = z.enum(REPORT_REASONS);

export const ReportRequestSchema = z.object({
  lessonId: z.string().max(LIMITS.lessonId),
  kind: z.enum(FEEDBACK_KINDS),
  reason: ReportReasonSchema,
  /** The AI text being reported, so it can be reviewed. Never the learner's own answer. */
  aiText: z.string().trim().min(1).max(LIMITS.aiText),
  note: z.string().trim().max(LIMITS.reportNote).optional(),
  appVersion: z.string().max(LIMITS.appVersion).optional(),
});

export type ReportRequest = z.infer<typeof ReportRequestSchema>;

// Fails to compile if the schema and shared/api.ts drift apart.
export type _ContractCheck = Expect<Same<ReportRequest, SharedReportRequest>>;
