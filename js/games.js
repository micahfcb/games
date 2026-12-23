// Small pure helpers. No DOM access here, so Node can test them.

/** "2026-12-20" as "Dec 20, 2026", in local time. `new Date(text)` alone would read it as UTC. */
export function madeOn(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** The next position in a list that wraps around. */
export const step = (at, by, count) => (at + by + count) % count;
