// Pure logic: which repos are games, what a game's page says about it, and how dates read.
// No DOM access here, so Node can test it.

export const gameUrl = (owner, name) => `https://${owner}.github.io/${name}/`;

/** The repos that count as games, newest first. A game is a public repo with a live site. */
export function pickGames(repos, hidden = []) {
  return repos
    .filter((r) => r.has_pages && !r.fork && !r.archived && !r.private)
    .filter((r) => !hidden.includes(r.name) && !r.name.endsWith('.github.io'))
    .filter((r) => !(r.topics ?? []).includes('not-a-game'))
    .map((r) => ({ name: r.name, description: r.description ?? '', created: r.created_at, updated: r.pushed_at }))
    .sort((a, b) => b.created.localeCompare(a.created));
}

/** "my-cool-game" becomes "My cool game", for a game whose page has no title. */
export function titleFromName(name) {
  const words = name.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const absolute = (href, base) => {
  if (!href) return null;
  try {
    const url = new URL(href, base);
    return url.protocol === 'https:' ? url.href : null;
  } catch { return null; }
};

/** One game for the list: the repo's facts, plus what the game's own page says when it is known. */
export function describe(repo, page, base) {
  return {
    ...repo,
    title: page?.title?.trim() || titleFromName(repo.name),
    description: page?.description?.trim() || repo.description,
    color: /^#[0-9a-f]{6}$/i.test(page?.color ?? '') ? page.color : null,
    image: absolute(page?.image, base),
    preload: absolute(page?.preload, base),
  };
}

/** Pictures to try, best first. The icon comes last and is drawn smaller. */
export function pictures(game, base, cover) {
  const wide = [game.image, cover, game.preload].filter(Boolean).map((src) => ({ src, icon: false }));
  return [...wide,
    { src: `${base}icons/icon-512.png`, icon: true },
    { src: `${base}icons/apple-touch-icon.png`, icon: true }];
}

/** True when white text reads better than dark text on this #rrggbb color. */
export function needsWhiteText(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.179;
}

/** "today", "yesterday", "Dec 20", or "Dec 20, 2025", in the reader's own time zone. */
export function dayName(iso, now = new Date()) {
  const date = new Date(iso);
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(date)) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
}

/** "Made Dec 20, updated today". The second half drops out when it says nothing new. */
export function dateLine(game, now = new Date()) {
  const made = dayName(game.created, now);
  const updated = dayName(game.updated, now);
  return made === updated ? `Made ${made}` : `Made ${made}, updated ${updated}`;
}
