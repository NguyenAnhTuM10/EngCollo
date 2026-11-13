// Unit tests for pure pieces: config, rules, rate limiter, prompt, output schemas.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { loadEnv } from '../src/config/env.ts';
import { applyFeedbackRules } from '../src/domain/feedback-rules.ts';
import { createMemoryRateLimiter } from '../src/infra/rate-limiter.ts';
import { buildUserTurn, SYSTEM_PROMPT } from '../src/prompts/feedback.prompt.ts';
import { FeedbackRequestSchema, type FeedbackRequest } from '../src/schemas/feedback-request.schema.ts';
import { OUTPUT_SCHEMA_BY_KIND } from '../src/schemas/feedback-output.schema.ts';
import { correction, validAnswer } from './helpers.ts';

test('env: defaults apply and bad values fail fast', () => {
  const env = loadEnv({});
  assert.equal(env.PORT, 8787);
  assert.equal(env.TRUST_PROXY, false);
  assert.throws(() => loadEnv({ PORT: 'abc' }), /Invalid environment/);
});

test('rules: combine feedback keeps at most two fixes and nothing else changes', () => {
  const request = FeedbackRequestSchema.parse({
    kind: 'combine', lessonId: 'x', level: 'l5', targetBand: 6.5, a: 'A', b: 'B', connector: 'while', attempt: 'A while B',
  });
  const out = applyFeedbackRules(request, correction as never);
  assert.equal(out.fixes.length, 2);
  assert.equal(out.natural, correction.natural);
});

test('rate limiter: counts per key inside the window', () => {
  let t = 0;
  const limiter = createMemoryRateLimiter({ limit: 2, windowMs: 1000, now: () => t });
  assert.deepEqual([limiter.hit('a'), limiter.hit('a'), limiter.hit('a'), limiter.hit('b')], [true, true, false, true]);
  t = 1500;
  assert.equal(limiter.hit('a'), true, 'window slides');
});

test('prompt: user turn derives next band when missing and hides the lesson id', () => {
  const request = FeedbackRequestSchema.parse({ ...validAnswer, nextBand: undefined }) as FeedbackRequest;
  const turn = buildUserTurn(request);
  assert.ok(turn.includes('"nextBand": "6.0"'), 'B1 learner → next step 6.0');
  assert.ok(!turn.includes('lessonId'));
  assert.ok(SYSTEM_PROMPT.includes('EngCollo'));
});

test('output schemas build for the model and ask for the new fields', () => {
  for (const schema of Object.values(OUTPUT_SCHEMA_BY_KIND)) {
    assert.equal(betaZodOutputFormat(schema).type, 'json_schema');
  }
  const answer = JSON.stringify(betaZodOutputFormat(OUTPUT_SCHEMA_BY_KIND.answer).schema);
  for (const field of ['fromYou', 'nextStep', 'category']) assert.ok(answer.includes(`"${field}"`), field);
});
