import { animate } from 'animejs';
import { createLoop } from './loop.js';
import './style.css';
import { initRoute } from './route.js';

const nav = document.querySelector('nav');
const menu = document.querySelector('.menu');
const languages = document.querySelectorAll('.languages button');
const copy = [...document.querySelectorAll('[data-en]')];
const stages = [...document.querySelectorAll('.stages button')];
const glyphs = document.querySelectorAll('.glyph');
const rotor = document.querySelector('.rotor');
const story = document.querySelector('.story');
const hero = document.querySelector('.hero');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let active = -1;

document.querySelector('#year').textContent = new Date().getFullYear();
copy.forEach((el) => {
  el.dataset.de = el.textContent;
});
languages.forEach((button) =>
  button.addEventListener('click', () => {
    const german = button.lang === 'de';
    document.documentElement.lang = button.lang;
    document.title = german
      ? 'Aigileworks — KI im Arbeitsalltag'
      : 'Aigileworks — AI at work';
    languages.forEach((el) => el.setAttribute('aria-pressed', String(el === button)));
    copy.forEach((el) => {
      el.textContent = el.dataset[button.lang];
    });
    menu.setAttribute('aria-label', german ? 'Menü' : 'Menu');
    measure();
  }),
);

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const canvas = document.querySelector('canvas');
const colors = ['#ffb57e', '#68eeff', '#ff90b2', '#85ffd4', '#ffda64'];
const last = stages.length - 1;
// Seek a paused Anime.js animation, never start a clock or intercept wheel gestures.
const dial = animate(rotor, { rotate: [0, 360], duration: last * 1000, ease: 'linear', autoplay: false });
let paint;
let previous = -1;
let start = 0;
let distance = 0;
let frame = 0;
let width = 0;

function render(progress) {
  const index = Math.round(progress);
  if (active !== index) {
    active = index;
    story.style.setProperty('--signal', colors[index]);
    stages.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      glyphs[i].classList.toggle('active', index === i);
    });
  }
  if (previous === progress) return;
  previous = progress;
  dial.seek(progress * 1000);
  paint(progress);
}

function syncScroll() {
  frame = 0;
  if (!distance) return;
  render(Math.max(0, Math.min(last, ((scrollY - start) * last) / distance)));
}

function measure() {
  if (width !== canvas.clientWidth) {
    width = canvas.clientWidth;
    paint = createLoop(canvas);
    previous = -1;
  }
  // On phones the introduction scrolls away before the diagram pins.
  const spare = innerHeight - hero.offsetHeight;
  const pin = Math.min(spare < 0 ? spare : spare / 2, story.offsetTop);
  const fits =
    hero.offsetHeight - (canvas.getBoundingClientRect().top - hero.getBoundingClientRect().top) <=
    innerHeight;
  story.classList.toggle('guided', !motion.matches && fits);
  hero.style.setProperty('--pin', pin + 'px');
  start = story.getBoundingClientRect().top + scrollY - pin;
  distance = story.offsetHeight - hero.offsetHeight;
  if (distance) syncScroll();
  else render(active < 0 ? 0 : active);
}

stages.forEach((button, index) =>
  button.addEventListener('click', () => {
    if (!distance) render(index);
    else window.scrollTo({ top: start + (distance * index) / last, behavior: 'smooth' });
  }),
);
window.addEventListener(
  'scroll',
  () => {
    if (distance && !frame) frame = requestAnimationFrame(syncScroll);
  },
  { passive: true },
);
window.addEventListener('resize', measure);
motion.addEventListener('change', measure);
new ResizeObserver(measure).observe(hero);
measure();

initRoute(motion);
