// Use case: accept a learner's report about an AI answer and store it for review.

import type { ReportRepository, StoredReport } from '../repositories/report.repository.ts';
import type { ReportRequest } from '../schemas/report.schema.ts';

export interface ReportService {
  submit(report: ReportRequest): Promise<{ id: string }>;
}

export function createReportService(deps: {
  repository: ReportRepository;
  newId?: () => string;
  now?: () => Date;
}): ReportService {
  const newId = deps.newId ?? (() => crypto.randomUUID());
  const now = deps.now ?? (() => new Date());
  return {
    async submit(report) {
      const stored: StoredReport = { ...report, id: newId(), receivedAt: now().toISOString() };
      await deps.repository.save(stored);
      return { id: stored.id };
    },
  };
}
