// HTTP adapter for reports about AI answers.

import type { Context } from 'hono';

import { ReportRequestSchema } from '../schemas/report.schema.ts';
import type { ReportService } from '../services/report.service.ts';
import { parseBody } from './http.ts';

export function createReportController(service: ReportService) {
  return {
    async create(c: Context) {
      const report = await parseBody(c, ReportRequestSchema);
      const { id } = await service.submit(report);
      return c.json({ id }, 202);
    },
  };
}
