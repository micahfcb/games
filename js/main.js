import { GAMES } from './data/games.js';
import { madeOn, step } from './games.js';

const SLIDE_TIME = 4000;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const $ = (id) => document.getElementById(id);
const [backdrop, stage, info, dots, list] = ['backdrop', 'stage', 'info', 'dots', 'games'].map($);
const views = new Map(); // One entry per game that has been selected: its pictures and its backdrop.
const rows = [];
const panels = [];
let selected = -1;
let slide = 0;
let timer = 0;

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function picture(src, className = '') {
  const img = make('img', className);
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  img.src = src;
  return img;
}

const iconOf = (game) => `${game.url}icons/icon-512.png`;
const faceOf = (game) => game.images[0] ?? iconOf(game);

// ---------- Pictures of the selected game ----------

function makeView(game) {
  const track = make('div', 'track');
  const sources = game.images.length ? game.images : [iconOf(game)];
  sources.forEach((src, i) => {
    const link = make('a', 'slide');
    link.href = game.url;
    const drawing = src.startsWith(`covers/${game.name}-drawing-`);
    const label = drawing ? 'original drawing' : 'picture';
    link.setAttribute('aria-label', `Play ${game.title}, ${label} ${i + 1} of ${sources.length}`);
    if (i) link.tabIndex = -1; // One Tab stop per game. The dots reach the other pictures.
    const img = picture(src, game.images.length ? '' : 'icon');
    if (drawing) img.classList.add('drawing');
    img.onerror = () => img.remove();
    link.append(img);
    track.append(link);
  });
  track.addEventListener('scroll', () => {
    if (track !== views.get(selected)?.track) return;
    const now = Math.round(track.scrollLeft / track.clientWidth);
    if (now !== slide) markSlide(now);
  }, { passive: true });
  // Gameplay is more colorful than most covers, so it lights the room.
  const glow = picture(game.images[1] ?? faceOf(game));
  stage.append(track);
  backdrop.append(glow);
  return { track, glow, count: sources.length };
}

function markSlide(now) {
  slide = now;
  [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === now)));
}

function goTo(now, behavior = calm.matches ? 'auto' : 'smooth') {
  const { track } = views.get(selected);
  track.scrollTo({ left: now * track.clientWidth, behavior });
}

function stopShow() { clearInterval(timer); timer = 0; }

/** Moves through the pictures until someone takes over. */
function startShow() {
  stopShow();
  const { count } = views.get(selected);
  if (count < 2 || calm.matches) return;
  timer = setInterval(() => { if (!document.hidden) goTo(step(slide, 1, count)); }, SLIDE_TIME);
}

function drawDots(count) {
  $('arrows').hidden = count < 2;
  dots.replaceChildren(...(count < 2 ? [] : Array.from({ length: count }, (_, i) => {
    const dot = make('button', 'dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Picture ${i + 1} of ${count}`);
    dot.addEventListener('click', () => { stopShow(); goTo(i); });
    return dot;
  })));
}

// ---------- The menu ----------

function select(at) {
  if (at === selected) return;
  selected = at;
  if (!views.has(at)) views.set(at, makeView(GAMES[at]));
  const view = views.get(at);
  view.track.offsetWidth; // Lays the new view out first, so it fades in instead of popping.
  for (const [i, { track, glow }] of views) {
    track.classList.toggle('on', i === at);
    track.inert = i !== at;
    glow.classList.toggle('on', i === at);
  }
  rows.forEach((row, i) => row.setAttribute('aria-current', String(i === at)));
  panels.forEach((panel, i) => { panel.classList.toggle('on', i === at); panel.inert = i !== at; });
  view.track.scrollTo({ left: 0, behavior: 'instant' });
  drawDots(view.count);
  markSlide(0);
  startShow();
  // Coming back from a game shows that game again.
  history.replaceState(null, '', `#${GAMES[at].name}`);
}

function makeRow(game, i) {
  const item = make('li');
  const row = make('button', 'row');
  row.type = 'button';
  const words = make('span', 'row-words');
  words.append(make('span', 'row-title', game.title), make('span', 'date', madeOn(game.made)));
  const thumb = make('span', 'thumb');
  const img = picture(faceOf(game));
  img.onerror = () => img.remove();
  thumb.append(img);
  row.append(thumb, words);
  row.addEventListener('click', () => {
    if (i === selected) location.href = game.url; // A second tap plays.
    else select(i);
  });
  rows.push(row);
  item.append(row);
  return item;
}

function makePanel(game) {
  const panel = make('div', 'panel');
  const words = make('div', 'words');
  words.append(make('h2', '', game.title), make('p', 'about', game.description));
  const play = make('a', 'play', 'Play');
  play.href = game.url;
  play.setAttribute('aria-label', `Play ${game.title}`);
  panel.append(words, play);
  panels.push(panel);
  return panel;
}

list.append(...GAMES.map(makeRow));
info.append(...GAMES.map(makePanel));
list.addEventListener('keydown', (event) => {
  const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!by) return;
  event.preventDefault();
  select(step(selected, by, GAMES.length));
  rows[selected].focus();
  rows[selected].scrollIntoView({ block: 'nearest' });
});
for (const kind of ['pointerdown', 'wheel', 'keydown']) stage.addEventListener(kind, stopShow, { passive: true });
$('back').addEventListener('click', () => { stopShow(); goTo(step(slide, -1, views.get(selected).count)); });
$('next').addEventListener('click', () => { stopShow(); goTo(step(slide, 1, views.get(selected).count)); });
addEventListener('resize', () => { if (selected >= 0) goTo(slide, 'instant'); });

if (GAMES.length) select(Math.max(0, GAMES.findIndex((game) => `#${game.name}` === location.hash)));
document.body.classList.toggle('none', !GAMES.length);
