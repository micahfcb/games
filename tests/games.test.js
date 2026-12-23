import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { COVERS } from '../js/extras.js';
import { dateLine, dayName, describe, needsWhiteText, pickGames, pictures } from '../js/games.js';

const repo = (name, more = {}) => ({ name, has_pages: true, fork: false, archived: false, private: false, topics: [], description: 'Repo text', created_at: '2026-01-01T12:00:00Z', pushed_at: '2026-01-02T12:00:00Z', ...more });

test('only live, original, unhidden repos are games, newest first', () => {
  const repos = [
    repo('old'), repo('new', { created_at: '2026-03-01T12:00:00Z' }), repo('games'), repo('micahfcb.github.io'),
    repo('no-site', { has_pages: false }), repo('copy', { fork: true }), repo('shelved', { archived: true }),
    repo('homework', { topics: ['not-a-game'] }),
  ];
  assert.deepEqual(pickGames(repos, ['games']).map((g) => g.name), ['new', 'old']);
});

test('the game page wins, and the repo fills the gaps', () => {
  const base = 'https://x.github.io/sky-run/';
  const [game] = pickGames([repo('sky-run')]);
  const full = describe(game, { title: ' Sky Run ', description: 'Page text', color: '#112233', image: 'cover.png' }, base);
  assert.equal(full.title, 'Sky Run');
  assert.equal(full.description, 'Page text');
  assert.equal(full.image, `${base}cover.png`);
  const bare = describe(game, null, base);
  assert.equal(bare.title, 'Sky run');
  assert.equal(bare.description, 'Repo text');
  assert.equal(bare.color, null);
});

test('unsafe or odd values from a page are dropped', () => {
  const [game] = pickGames([repo('a')]);
  const out = describe(game, { color: 'red;}', image: 'javascript:alert(1)' }, 'https://x.github.io/a/');
  assert.equal(out.color, null);
  assert.equal(out.image, null);
});

test("a game's own picture comes first and its icon last", () => {
  const list = pictures({ image: 'og', preload: 'pre' }, 'b/', 'mine');
  assert.deepEqual(list.slice(0, 3).map((p) => p.src), ['og', 'mine', 'pre']);
  assert.ok(list.at(-1).icon);
});

test('every listed cover file exists', () => {
  for (const path of Object.values(COVERS)) assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
});

test('dates read like speech', () => {
  const now = new Date(2026, 11, 23, 8);
  const at = (...d) => new Date(...d).toISOString();
  assert.equal(dayName(at(2026, 11, 23, 1), now), 'today');
  assert.equal(dayName(at(2026, 11, 22, 23), now), 'yesterday');
  assert.equal(dayName(at(2026, 11, 20, 9), now), 'Dec 20');
  assert.equal(dayName(at(2025, 11, 20, 9), now), 'Dec 20, 2025');
  assert.equal(dateLine({ created: at(2026, 11, 20, 9), updated: at(2026, 11, 23, 1) }, now), 'Made Dec 20, updated today');
  assert.equal(dateLine({ created: at(2026, 11, 20, 9), updated: at(2026, 11, 20, 10) }, now), 'Made Dec 20');
});

test('text color follows the game color', () => {
  assert.equal(needsWhiteText('#04162F'), true);
  assert.equal(needsWhiteText('#ffd23f'), false);
});
