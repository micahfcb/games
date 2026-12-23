import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GAMES } from '../js/data/games.js';
import { dateLine, dayName } from '../js/games.js';

const now = new Date(2026, 11, 23, 8);

test('dates read like speech, in local time', () => {
  assert.equal(dayName('2026-12-23', now), 'today');
  assert.equal(dayName('2026-12-23', new Date(2026, 11, 23, 23, 59)), 'today');
  assert.equal(dayName('2026-12-22', new Date(2026, 11, 23, 0, 1)), 'yesterday');
  assert.equal(dayName('2026-12-20', now), 'Dec 20');
  assert.equal(dayName('2025-12-20', now), 'Dec 20, 2025');
});

test('the date line drops an update that says nothing new', () => {
  assert.equal(dateLine({ made: '2026-12-20', updated: '2026-12-23' }, now), 'Made Dec 20, updated today');
  assert.equal(dateLine({ made: '2026-12-20', updated: '2026-12-20' }, now), 'Made Dec 20');
});

test('every game has the full set of fields', () => {
  const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && new Date(text).toISOString().startsWith(text);
  for (const game of GAMES) {
    assert.deepEqual(Object.keys(game), ['name', 'title', 'description', 'url', 'cover', 'made', 'updated'], game.name);
    assert.match(game.name, /^[A-Za-z0-9._-]+$/);
    assert.ok(game.title.trim(), `${game.name} has no title`);
    assert.ok(game.description.trim(), `${game.name} has no description`);
    assert.match(game.url, /^https:\/\/.+\/$/, `${game.name}: the url must be https and end with a slash`);
    assert.ok(isDay(game.made) && isDay(game.updated), `${game.name} has a bad date`);
    assert.ok(game.updated >= game.made, `${game.name} was updated before it was made`);
  }
  assert.equal(new Set(GAMES.map((game) => game.name)).size, GAMES.length, 'a game is listed twice');
});

test('games are sorted newest first', () => {
  const made = GAMES.map((game) => game.made);
  assert.deepEqual(made, made.toSorted().reverse());
});

test('every cover is a real file, and every file is a cover in use', () => {
  const files = readdirSync(new URL('../covers/', import.meta.url)).filter((file) => !file.startsWith('.'));
  const used = GAMES.filter((game) => game.cover !== null).map((game) => game.cover);
  assert.deepEqual(files.map((file) => `covers/${file}`).sort(), used.sort());
});

test('the data file keeps the shape that the publishing script writes', () => {
  const source = readFileSync(new URL('../js/data/games.js', import.meta.url), 'utf8');
  assert.match(source, /^(\/\/.*\n)+export const GAMES = \[[\s\S]*\];\n?$/);
});
