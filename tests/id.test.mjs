import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isUserId, newUserId } from '../src/lib/id.ts';

test('a new learner id is a valid UUID v4 and never repeats', () => {
  const ids = new Set(Array.from({ length: 500 }, () => newUserId()));
  assert.equal(ids.size, 500);
  for (const id of ids) assert.ok(isUserId(id), id);
});

test('works on a phone without crypto.randomUUID (getRandomValues or Math.random)', () => {
  const withBytes = newUserId({ getRandomValues: (a) => a.fill(7) });
  assert.ok(isUserId(withBytes), withBytes);
  const bare = newUserId({});
  assert.ok(isUserId(bare), bare);
});

test('empty, broken or wrong-type ids are rejected', () => {
  for (const bad of ['', 'abc', 42, null, undefined, '00000000-0000-0000-0000-000000000000']) {
    assert.equal(isUserId(bad), false, String(bad));
  }
});
