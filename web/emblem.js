'use strict';
const stage = document.querySelector('.stage');
const motion = document.querySelector('#emblem-motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches, visible = true;
function syncMotion() {
  stage.classList.toggle('moving', playing && visible && !document.hidden);
  motion.textContent = playing ? 'Pause motion' : 'Play motion';
}
motion.hidden = false;
motion.addEventListener('click', () => { playing = !playing; syncMotion(); });
const preferenceChanged = event => { playing = !event.matches; syncMotion(); };
if (reduced.addEventListener) reduced.addEventListener('change', preferenceChanged);
else reduced.addListener(preferenceChanged);
document.addEventListener('visibilitychange', syncMotion);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMotion(); }).observe(stage);
}
syncMotion();
