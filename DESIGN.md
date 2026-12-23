# Micah's Games: design notes

**Job:** I open this to pick one of Micah's games in about 5 seconds.

**Screen:** one. Title, then the games, newest first. The newest game is the biggest card. A tap opens the game in the same tab.

**States**
- First visit: the starter list in `js/extras.js`, replaced when GitHub answers.
- Offline or rate limited: the last list, plus one line that says the check failed.
- No games: one line that says where the first one will appear.
- A repo whose site is not live yet (404) stays hidden.

**Look:** loud, playful, arcade. Cabinet yellow `#ffc928` with purple ink `#1c1147`; dark mode swaps them. Lilita One for titles, the rounded system face for text. Each card is an arcade button in the game's own `theme-color`, with a hard lip that it presses into. That press is the one bold element. No other motion.

**Decisions (2026-12-23)**
- The list is read live from GitHub, with no build job and no manual step.
- Every public repo on the account with a live site is a game. The topic `not-a-game` hides one.
- Sorted by when the game was made, so an update to an old game does not reorder the list. The card also shows the last update.
- A game's own `og:image` wins over a cover stored here, so a stored cover never blocks a newer one.

**Out of scope:** search, play counts, accounts, editing.
