// HTTP-level tests: the whole stack (middleware → route → controller → service → rules) with a fake model.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildTestApp, post, validAnswer } from './helpers.ts';

test('GET /health reports ok', async () => {
  const { app } = buildTestApp();
  const res = await app.request('/health');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});

test('POST /v1/feedback returns tidied feedback', async () => {
  const { app, calls } = buildTestApp();
  const res = await app.request(post('/v1/feedback', validAnswer));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.fixes.length, 2, 'at most 2 fixes');
  assert.equal(body.collocations.length, 2, 'at most 2 collocations');
  assert.equal(body.collocations[0].variations.length, 3, 'at most 3 variations');
  assert.equal(body.quiz.options.length, 3);
  assert.equal(body.quiz.answerIndex, 2, 'answer index clamped into range');
  assert.ok(calls[0]?.user.includes('"nextBand": "6.0"'));
  assert.ok(!calls[0]?.user.includes('edu-1'), 'lesson id is not sent to the model');
});

test('chosen phrases are never returned again as collocations', async () => {
  const { app } = buildTestApp();
  const res = await app.request(post('/v1/feedback', { ...validAnswer, chosenPhrases: ['A solid foundation'] }));
  const body = await res.json();
  assert.ok(!body.collocations.some((c: { phrase: string }) => c.phrase === 'a solid foundation'));
});

test('invalid input gets 400 with a stable error code', async () => {
  const { app } = buildTestApp();
  for (const body of [{ ...validAnswer, targetBand: 9 }, { ...validAnswer, answer: '   ' }, { kind: 'nope' }]) {
    const res = await app.request(post('/v1/feedback', body));
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error, 'invalid_request');
  }
  const notJson = await app.request(
    new Request('http://test/v1/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' }),
  );
  assert.equal(notJson.status, 400);
});

test('oversized bodies are rejected with 413', async () => {
  const { app } = buildTestApp();
  const res = await app.request(post('/v1/feedback', { ...validAnswer, answer: 'x'.repeat(20_000) }));
  assert.equal(res.status, 413);
});

test('rate limit answers 429 after the limit', async () => {
  const { app } = buildTestApp({ limit: 2 });
  const statuses = [];
  for (let i = 0; i < 3; i++) statuses.push((await app.request(post('/v1/feedback', validAnswer))).status);
  assert.deepEqual(statuses, [200, 200, 429]);
});

test('AI outage becomes 502 ai_unavailable', async () => {
  const { app } = buildTestApp({ fail: true });
  const res = await app.request(post('/v1/feedback', validAnswer));
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'ai_unavailable');
});

test('POST /v1/reports stores the report and answers 202', async () => {
  const { app, reports } = buildTestApp();
  const res = await app.request(
    post('/v1/reports', { lessonId: 'edu-1', kind: 'answer', reason: 'inappropriate', aiText: 'Some AI text' }),
  );
  assert.equal(res.status, 202);
  assert.equal((await res.json()).id, 'report-1');
  assert.equal(reports.length, 1);
  assert.equal(reports[0]?.reason, 'inappropriate');
});

test('unknown routes get 404 and security headers are set', async () => {
  const { app } = buildTestApp();
  const res = await app.request('/v1/nothing');
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});
