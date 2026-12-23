import { COVERS, HIDDEN, OWNER, STARTER_GAMES } from './extras.js';
import { dateLine, gameUrl, needsWhiteText, pictures } from './games.js';
import { fetchGames } from './github.js';
import { prefersReducedMotion, showBuildLabel } from './shell.js';
import { createStore } from './store.js';

// GitHub allows 60 anonymous requests an hour, so do not ask more than once a minute.
const CHECK_EVERY = 60000;
// A smaller picture is a sprite or a logo, not a cover.
const MIN_COVER_WIDTH = 600;

const store = createStore({ games: STARTER_GAMES, checkedAt: 0 }, {
  validate(saved) {
    if (!Array.isArray(saved.games)) throw new Error('No list of games');
    return saved;
  },
});
let state = store.load();

const listEl = document.getElementById('games');
const statusEl = document.getElementById('status');
const cards = new Map();

/** Loads the best picture that works, off screen, and shows it only when it is ready. */
function showPicture(card, game) {
  const options = pictures(game, gameUrl(OWNER, game.name), COVERS[game.name]);
  const key = options.map((o) => o.src).join(' ');
  if (card.pictureKey === key) return;
  card.pictureKey = key;
  const tryNext = (i) => {
    if (i >= options.length || card.pictureKey !== key) return;
    const { src, icon } = options[i];
    const img = new Image();
    img.alt = '';
    img.className = icon ? 'art-icon' : 'art-cover';
    img.onload = () => {
      if (card.pictureKey !== key) return;
      if (!icon && img.naturalWidth < MIN_COVER_WIDTH) tryNext(i + 1);
      else card.art.replaceChildren(img);
    };
    img.onerror = () => tryNext(i + 1);
    img.src = src;
  };
  tryNext(0);
}

function makeCard(game) {
  const el = document.createElement('li');
  el.innerHTML = '<a class="game"><span class="art"></span><span class="words"><h2></h2><p class="about"></p><p class="date"></p></span></a>';
  const card = { el, link: el.querySelector('a'), art: el.querySelector('.art'), title: el.querySelector('h2'), about: el.querySelector('.about'), date: el.querySelector('.date') };
  card.link.href = gameUrl(OWNER, game.name);
  return card;
}

function render() {
  const items = state.games.map((game) => {
    if (!cards.has(game.name)) cards.set(game.name, makeCard(game));
    const card = cards.get(game.name);
    card.title.textContent = game.title;
    card.about.textContent = game.description;
    card.date.textContent = dateLine(game);
    if (game.color) {
      card.link.style.setProperty('--game', game.color);
      card.link.style.setProperty('--on-game', needsWhiteText(game.color) ? 'var(--white)' : 'var(--ink)');
    }
    showPicture(card, game);
    return card.el;
  });
  const same = items.length === listEl.children.length && items.every((el, i) => el === listEl.children[i]);
  if (!same) listEl.replaceChildren(...items);
}

function update() {
  const before = [...listEl.children].length;
  if (before && document.startViewTransition && !prefersReducedMotion() && before !== state.games.length) document.startViewTransition(render);
  else render();
}

let checking = false;
async function check() {
  if (checking || Date.now() - state.checkedAt < CHECK_EVERY) return;
  checking = true;
  try {
    const games = await fetchGames(OWNER, HIDDEN, state.games);
    state = { games, checkedAt: Date.now() };
    store.save(state);
    update();
    statusEl.textContent = games.length ? '' : 'No games yet. The first one shows up here when it is published.';
  } catch {
    statusEl.textContent = 'Could not check for new games. Open this page again in a few minutes.';
  } finally {
    checking = false;
  }
}

showBuildLabel();
render();
check();
// Coming back from a game, or reopening the Home Screen app, checks again.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
addEventListener('pageshow', (event) => { if (event.persisted) check(); });
