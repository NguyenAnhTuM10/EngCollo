// ReportRepository that writes each report as one structured log line (no database yet).
// The flagged AI text is kept, because reviewing it is the purpose of a report; learner answers are not sent here.

import type { LogFields } from '../lib/logger.ts';
import type { ReportRepository, StoredReport } from './report.repository.ts';

export function createLogReportRepository(write: (event: string, fields: LogFields) => void): ReportRepository {
  return {
    async save(report: StoredReport) {
      write('report.received', {
        id: report.id,
        receivedAt: report.receivedAt,
        lessonId: report.lessonId,
        kind: report.kind,
        reason: report.reason,
        appVersion: report.appVersion,
        note: report.note,
        aiText: report.aiText,
      });
    },
  };
}
