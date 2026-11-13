// In-app reporting of AI answers (Google Play AI-generated content policy).

import { AppConfig } from '@/config/app';
import type { TurnRequest } from '@/lib/types';

import { postJson } from './api/client';

export type ReportReason = 'incorrect' | 'inappropriate' | 'other';

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'incorrect', label: 'Sửa sai hoặc không chính xác' },
  { value: 'inappropriate', label: 'Không phù hợp, xúc phạm' },
  { value: 'other', label: 'Lý do khác' },
];

export async function sendReport(input: {
  lessonId: string;
  kind: TurnRequest['kind'];
  reason: ReportReason;
  aiText: string;
}): Promise<void> {
  await postJson('/v1/reports', { ...input, aiText: input.aiText.slice(0, 4000), appVersion: AppConfig.version });
}
