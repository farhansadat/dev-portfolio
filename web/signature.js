'use strict';
const stage = document.querySelector('.stage');
const motion = document.querySelector('#signature-motion');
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
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  stage.addEventListener('pointermove', event => {
    if (!playing) return;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--tilt-x', ((event.clientY - rect.top) / rect.height - .5) * -18 + 'deg');
    stage.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - .5) * 24 + 'deg');
  });
  const reset = () => { stage.style.removeProperty('--tilt-x'); stage.style.removeProperty('--tilt-y'); };
  stage.addEventListener('pointerleave', reset);
  motion.addEventListener('click', reset);
  if (reduced.addEventListener) reduced.addEventListener('change', reset);
}
