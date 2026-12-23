// Cache busting: every file that index.html loads must carry a current stamp.
// If a test here fails, run `npm run stamp`, then fix any problem it prints.
// See scripts/stamp.js for why.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, importProblems, stampedIndex, unversionedRefs } from '../scripts/stamp.js';

const index = () => readFileSync(join(ROOT, 'index.html'), 'utf8');

test('index.html stamps match the files (run npm run stamp)', () => {
  assert.equal(index(), stampedIndex(index()));
});

test('index.html carries a build id', () => {
  assert.match(index(), /<meta name="build" content="[0-9a-f]{8}">/);
});

test('nothing in index.html loads without a stamp', () => {
  assert.deepEqual(unversionedRefs(index()), []);
});

test('every module import is relative, exists, and has a stamp', () => {
  assert.deepEqual(importProblems(), []);
});
