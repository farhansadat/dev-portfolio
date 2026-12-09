'use strict';

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.getElementById('ambient-motion');
  const active = new Set();
  const fields = [...document.querySelectorAll('.ambient')];
  let enabled = true;
  try { enabled = localStorage.getItem('portfolio-ambient-motion') !== 'off'; } catch {}

  function sync() {
    toggle.setAttribute('aria-pressed', String(enabled && !reduced.matches));
    toggle.disabled = reduced.matches;
    toggle.textContent = reduced.matches ? 'Particles: reduced motion' : 'Particles: ' + (enabled ? 'on' : 'off');
    for (const field of fields) {
      field.classList.toggle('drifting', enabled && !reduced.matches && !document.hidden && active.has(field));
    }
  }

  for (const field of fields) {
    for (let i = 0; i < 10; i++) {
      const dot = document.createElement('i');
      dot.style.setProperty('--x', (6 + i * 53 % 88) + '%');
      dot.style.setProperty('--y', (9 + i * 37 % 80) + '%');
      dot.style.setProperty('--size', (2 + i % 3) + 'px');
      dot.style.setProperty('--delay', (-i * 3.7) + 's');
      dot.style.setProperty('--duration', (12 + i % 5 * 2) + 's');
      field.append(dot);
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target);
        else active.delete(entry.target);
      }
      sync();
    });
    fields.forEach(field => observer.observe(field));
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem('portfolio-ambient-motion', enabled ? 'on' : 'off'); } catch {}
    sync();
  });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
