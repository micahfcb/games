// How a game's dates read. No DOM access here, so Node can test it.

/** "2026-12-20" as midnight in the reader's own time zone. `new Date(text)` would read it as UTC. */
function localDate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** "today", "yesterday", "Dec 20", or "Dec 20, 2025". */
export function dayName(text, now = new Date()) {
  const date = localDate(text);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Rounding absorbs the 23 and 25 hour days around a clock change.
  const days = Math.round((today - date) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
}

/** "Made Dec 20, updated today". The second half drops out when it says nothing new. */
export function dateLine({ made, updated }, now = new Date()) {
  const first = dayName(made, now);
  const last = dayName(updated, now);
  return first === last ? `Made ${first}` : `Made ${first}, updated ${last}`;
}
