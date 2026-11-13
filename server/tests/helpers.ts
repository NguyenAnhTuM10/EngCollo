// Test doubles: a fake language model and an app wired with in-memory pieces. No network.

import { createApp } from '../src/app.ts';
import { AiUnavailableError } from '../src/domain/errors.ts';
import { createMemoryRateLimiter } from '../src/infra/rate-limiter.ts';
import { silentLogger } from '../src/lib/logger.ts';
import type { LlmProvider, StructuredRequest } from '../src/providers/llm/llm-provider.ts';
import type { StoredReport } from '../src/repositories/report.repository.ts';
import { createFeedbackService } from '../src/services/feedback.service.ts';
import { createReportService } from '../src/services/report.service.ts';

export const correction = {
  praise: 'Bạn nêu ý rất rõ.',
  natural: 'I think both are important.',
  nextStep: 'I think theory and practice go hand in hand.',
  target: 'In my view, theory and practice go hand in hand.',
  fixes: [
    { wrong: 'both is', right: 'both are', why: 'Số nhiều.', category: 'verb_pattern' },
    { wrong: 'understand about', right: 'understand', why: 'Bỏ about.', category: 'preposition' },
    { wrong: 'a b', right: 'c d', why: 'x', category: 'other' },
  ],
};

export const answerFeedback = {
  ...correction,
  collocations: [
    { fromYou: 'basic', phrase: 'a solid foundation', meaning: 'nền tảng', example: 'e', variations: ['1', '2', '3', '4'] },
    { fromYou: 'both', phrase: 'go hand in hand', meaning: 'đi đôi', example: 'e', variations: ['1'] },
    { fromYou: 'x', phrase: 'extra', meaning: 'x', example: 'e', variations: [] },
  ],
  quiz: { sentence: 'Theory gives a ____ foundation.', options: ['solid', 'hard', 'thick', 'soft'], answerIndex: 7, explain: 'x' },
  builder: { a: 'A.', b: 'B.', connector: 'while', hint: 'While + mệnh đề' },
};

export function fakeLlm(output: unknown = answerFeedback, fail = false) {
  const calls: StructuredRequest<unknown>[] = [];
  const llm: LlmProvider = {
    model: 'fake-model',
    async generateStructured<T>(request: StructuredRequest<T>) {
      calls.push(request as StructuredRequest<unknown>);
      if (fail) throw new AiUnavailableError();
      return { data: output as T, servedBy: 'fake-model', usage: { inputTokens: 1, outputTokens: 1, cachedInputTokens: 0 } };
    },
  };
  return { llm, calls };
}

export function buildTestApp(options: { output?: unknown; fail?: boolean; limit?: number } = {}) {
  const { llm, calls } = fakeLlm(options.output, options.fail);
  const reports: StoredReport[] = [];
  const app = createApp({
    env: { AI_MODEL: 'fake-model', ALLOWED_ORIGINS: '*', TRUST_PROXY: false },
    logger: silentLogger,
    rateLimiter: createMemoryRateLimiter({ limit: options.limit ?? 100, windowMs: 60_000 }),
    feedbackService: createFeedbackService({ llm, logger: silentLogger }),
    reportService: createReportService({
      repository: { save: async (r) => void reports.push(r) },
      newId: () => 'report-1',
    }),
  });
  return { app, calls, reports };
}

export const validAnswer = {
  kind: 'answer',
  lessonId: 'edu-1',
  level: 'l5',
  targetBand: 6.5,
  nextBand: 6,
  question: 'Do students learn better through practice or theory?',
  answer: 'I think both of them is important.',
  part: 3,
};

export const post = (path: string, body: unknown) =>
  new Request(`http://test${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
