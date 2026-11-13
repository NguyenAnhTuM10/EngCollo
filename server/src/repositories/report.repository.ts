// Port for storing reports about AI answers. Today: the server log. Later: a database table,
// by adding another implementation of this interface and wiring it in main.ts.

import type { ReportRequest } from '../schemas/report.schema.ts';

export type StoredReport = ReportRequest & {
  id: string;
  receivedAt: string;
};

export interface ReportRepository {
  save(report: StoredReport): Promise<void>;
}
