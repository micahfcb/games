import { GAMES } from './data/games.js';
import { dateLine } from './games.js';
import { showBuildLabel } from './shell.js';

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function picture(src, className, { eager = false } = {}) {
  const img = make('img', className);
  img.alt = ''; // The title is in the same link.
  img.decoding = 'async';
  img.loading = eager ? 'eager' : 'lazy';
  if (eager) img.fetchPriority = 'high';
  img.src = src;
  return img;
}

/** The game's icon on a soft enlargement of itself, for a game with no cover. */
function showIcon(art, game, options) {
  const src = `${game.url}icons/icon-512.png`;
  const icon = picture(src, 'art-icon', options);
  // With no icon either, the plain panel stays.
  icon.onerror = () => icon.remove();
  art.style.setProperty('--icon', `url("${src}")`);
  art.replaceChildren(icon);
}

function makeArt(game, options) {
  const art = make('div', 'art');
  if (game.cover) {
    const cover = picture(game.cover, 'art-cover', options);
    cover.onerror = () => showIcon(art, game, options);
    art.append(cover);
  } else {
    showIcon(art, game, options);
  }
  return art;
}

function makeGame(game, { featured = false } = {}) {
  const link = make('a', featured ? 'game featured' : 'game');
  link.href = game.url;
  const about = make('div', 'about');
  about.append(make('p', '', game.description), make('p', 'date', dateLine(game)));
  const words = make('div', 'words');
  words.append(make('h2', '', game.title), about);
  if (featured) words.append(make('span', 'play', 'Play'));
  link.append(makeArt(game, { eager: featured }), words);
  return link;
}

const [newest, ...others] = GAMES;
const list = document.getElementById('games');
if (newest) {
  document.getElementById('newest').append(makeGame(newest, { featured: true }));
  list.append(...others.map((game) => {
    const item = make('li');
    item.append(makeGame(game));
    return item;
  }));
}
list.hidden = !others.length;
document.getElementById('empty').hidden = Boolean(newest);
showBuildLabel();
