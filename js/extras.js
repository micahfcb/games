// Optional extras. New games need nothing here: they show up on their own.

/** The GitHub account whose games are listed. */
export const OWNER = 'micahfcb';

/** Repos that never show. A repo with the GitHub topic "not-a-game" is hidden too. */
export const HIDDEN = ['games'];

/** Pictures for games that do not have a cover of their own. A game's og:image wins over these. */
export const COVERS = {
  'orbit-outlaws': 'covers/orbit-outlaws.webp',
  'destroy-that-sea': 'covers/destroy-that-sea.webp',
};

/** Shown on the very first visit, until GitHub answers. It does not need updates. */
export const STARTER_GAMES = [
  { name: 'destroy-that-sea', title: 'Destroy That Sea', description: 'Swim to the next city: dodge sharks, dive for treasure and pop sea animals in bubbles.', color: '#04162F', image: null, preload: null, created: '2026-12-22T23:11:58Z', updated: '2026-12-23T06:09:29Z' },
  { name: 'orbit-outlaws', title: 'Orbit Outlaws', description: 'Steer a rocket car through 12 space arenas, bump your rivals and stay in orbit.', color: '#070921', image: null, preload: null, created: '2026-12-21T20:30:17Z', updated: '2026-12-22T07:56:44Z' },
  { name: 'kick-him-in-the-face', title: 'Kick Him in the Face!', description: 'Kick, dodge and steer your way through a three-city soccer survival cup. Watch for trap shots and aircraft lasers!', color: '#09244c', image: null, preload: 'https://micahfcb.github.io/kick-him-in-the-face/cover.webp', created: '2026-12-20T15:42:55Z', updated: '2026-12-22T05:35:41Z' },
];
