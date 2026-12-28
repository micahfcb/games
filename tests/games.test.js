import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GAMES } from '../js/data/games.js';
import { madeOn, step } from '../js/games.js';

test('the made date is a plain calendar date in local time', () => {
  assert.equal(madeOn('2026-12-20'), 'Dec 20, 2026');
  assert.equal(madeOn('2026-01-01'), 'Jan 1, 2026');
});

test('stepping wraps around at both ends', () => {
  assert.equal(step(2, 1, 3), 0);
  assert.equal(step(0, -1, 3), 2);
});

test('every game has the full set of fields', () => {
  const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && new Date(text).toISOString().startsWith(text);
  for (const game of GAMES) {
    assert.deepEqual(Object.keys(game), ['name', 'title', 'description', 'url', 'images', 'made'], game.name);
    assert.match(game.name, /^[A-Za-z0-9._-]+$/);
    assert.ok(game.title.trim(), `${game.name} has no title`);
    assert.ok(game.description.trim(), `${game.name} has no description`);
    assert.match(game.url, /^https:\/\/.+\/$/, `${game.name}: the url must be https and end with a slash`);
    assert.ok(isDay(game.made), `${game.name} has a bad date`);
  }
  assert.equal(new Set(GAMES.map((game) => game.name)).size, GAMES.length, 'a game is listed twice');
});

test('games are sorted newest first', () => {
  const made = GAMES.map((game) => game.made);
  assert.deepEqual(made, made.toSorted().reverse());
});

test('every picture is a real file, and every file is in use', () => {
  const files = readdirSync(new URL('../covers/', import.meta.url)).filter((file) => !file.startsWith('.'));
  const used = GAMES.flatMap((game) => game.images);
  assert.deepEqual(files.map((file) => `covers/${file}`).sort(), used.sort());
});

test('the data file keeps the shape that the publishing script writes', () => {
  const source = readFileSync(new URL('../js/data/games.js', import.meta.url), 'utf8');
  assert.match(source, /^(\/\/.*\n)+export const GAMES = \[[\s\S]*\];\n?$/);
});

test('original artwork follows gameplay and each image appears once', () => {
  for (const { name, images } of GAMES) {
    assert.equal(new Set(images).size, images.length, name);
    let found = false;
    for (const image of images) {
      const drawing = image.startsWith(`covers/${name}-drawing-`);
      assert.ok(!found || drawing, `${name} has a screenshot after a drawing`);
      found ||= drawing;
    }
  }
});
