import { createShift } from './shift.mjs';
import { formatReport } from './report.mjs';

const status = document.querySelector('.live');
const report = document.querySelector('#report');
const restart = document.querySelector('#restart');
const end = document.querySelector('#end');
const cameras = [...document.querySelectorAll('.camera')];
const grid = document.querySelector('.grid');
const timer = document.querySelector('#elapsed');
const clock = document.querySelector('#clock');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let shift = createShift(performance.now());

function updateVisibility() {
  shift.setVisible(!document.hidden, performance.now());
}
document.addEventListener('visibilitychange', updateVisibility);
updateVisibility();

function formatTime(seconds) {
  const values = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return values.map(value => String(value).padStart(2, '0')).join(':');
}

function tick(snapshot = shift.snapshot(performance.now())) {
  const seconds = Math.floor(snapshot.elapsedMs / 1000);
  timer.textContent = formatTime(seconds);
  clock.textContent = formatTime((17 * 3600 + 58 * 60 + 43 + seconds) % 86400);
}
let interval = setInterval(tick, 250);

function select(number) {
  const now = performance.now();
  shift.select(number, now);
  showCamera(shift.snapshot(now).camera, true);
}

function showCamera(camera, animate = false) {
  grid.classList.toggle('zoom', camera !== 0);
  cameras.forEach((button, index) => {
    button.hidden = camera !== 0 && camera !== index + 1;
    button.setAttribute('aria-pressed', camera === index + 1);
  });
  if (camera) cameras[camera - 1].focus({ preventScroll: true });
  if (animate && !motion.matches) {
    grid.getAnimations().forEach(animation => animation.cancel());
    grid.animate([
      { filter: 'brightness(1.7) grayscale(1)', transform: 'translateX(-1%)' },
      { filter: 'brightness(.7)', transform: 'translateX(.5%)' },
      { filter: 'none', transform: 'none' },
    ], 145);
  }
}

cameras.forEach((button, index) => {
  button.addEventListener('click', () => select(index + 1));
});
document.addEventListener('keydown', event => {
  // Finishing a shift moves focus to restart while Enter may still be held.
  if (event.repeat && event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
    event.preventDefault();
    return;
  }
  if (!report.hidden || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (/^[1-4]$/.test(event.key)) select(Number(event.key));
  if (event.key === 'Escape' && grid.classList.contains('zoom')) select(0);
});

end.addEventListener('click', () => {
  clearInterval(interval);
  const final = shift.snapshot(performance.now());
  tick(final);
  document.querySelector('#summary').textContent = formatReport(final);
  grid.hidden = true;
  end.hidden = true;
  report.hidden = false;
  status.textContent = 'Отчёт';
  restart.focus({ preventScroll: true });
});

restart.addEventListener('click', () => {
  report.hidden = true;
  status.textContent = 'Запись';
  grid.hidden = false;
  end.hidden = false;
  shift = createShift(performance.now());
  updateVisibility();
  tick();
  interval = setInterval(tick, 250);
  showCamera(0);
  cameras[0].focus({ preventScroll: true });
});

const hand = document.querySelector('.hand');
let idleTimer;

function wakeHand() {
  hand.classList.remove('idle');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => hand.classList.add('idle'), 15000);
}

function moveHand(event) {
  wakeHand();
  const x = event.clientX / innerWidth - .5;
  const y = event.clientY / innerHeight - .5;
  hand.style.setProperty('--x', x * 14 + '%');
  hand.style.setProperty('--y', y * 18 + '%');
}

function releaseHand() {
  hand.classList.remove('down');
}

window.addEventListener('pointermove', moveHand);
window.addEventListener('pointerdown', event => {
  moveHand(event);
  hand.classList.add('down');
});
window.addEventListener('pointerup', releaseHand);
window.addEventListener('pointercancel', releaseHand);
window.addEventListener('blur', releaseHand);
window.addEventListener('keydown', wakeHand);
wakeHand();
