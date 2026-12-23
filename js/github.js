// Reads the live list: repos from GitHub, then each game's own page for its title, text, and picture.
import { describe, gameUrl, pickGames } from './games.js';

const TIMEOUT = 10000;

function readPage(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const meta = (selector) => doc.querySelector(selector)?.getAttribute('content');
  return {
    title: doc.querySelector('title')?.textContent,
    description: meta('meta[name="description"]'),
    color: meta('meta[name="theme-color"]'),
    image: meta('meta[property="og:image"]'),
    preload: doc.querySelector('link[rel="preload"][as="image"]')?.getAttribute('href'),
  };
}

/** The games, newest first. `known` is the last list, used for a game whose page does not answer. */
export async function fetchGames(owner, hidden, known) {
  const res = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&sort=created`, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const repos = pickGames(await res.json(), hidden);
  const games = await Promise.all(repos.map(async (repo) => {
    const base = gameUrl(owner, repo.name);
    try {
      const page = await fetch(base, { cache: 'no-cache', signal: AbortSignal.timeout(TIMEOUT) });
      if (page.status === 404) return null; // The site is not live yet, so there is nothing to open.
      if (!page.ok) throw new Error(`The page answered ${page.status}`);
      return describe(repo, readPage(await page.text()), base);
    } catch {
      const last = known.find((g) => g.name === repo.name);
      return last ? { ...last, updated: repo.updated } : describe(repo, null, base);
    }
  }));
  return games.filter(Boolean);
}
