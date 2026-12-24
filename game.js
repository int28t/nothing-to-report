import { createShift } from './shift.mjs';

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

function tick() {
  const seconds = Math.floor(shift.snapshot(performance.now()).elapsedMs / 1000);
  timer.textContent = formatTime(seconds);
  clock.textContent = formatTime((17 * 3600 + 58 * 60 + 43 + seconds) % 86400);
}
setInterval(tick, 250);

function select(number) {
  shift.select(number, performance.now());
  const { camera } = shift.snapshot(performance.now());
  grid.classList.toggle('zoom', camera !== 0);
  cameras.forEach((button, index) => {
    button.hidden = camera !== 0 && camera !== index + 1;
    button.setAttribute('aria-pressed', camera === index + 1);
  });
  if (camera) cameras[camera - 1].focus({ preventScroll: true });
  if (!motion.matches) {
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
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (/^[1-4]$/.test(event.key)) select(Number(event.key));
  if (event.key === 'Escape' && grid.classList.contains('zoom')) select(0);
});
