'use strict';

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggles = [...document.querySelectorAll('[data-ambient-motion]')];
  const active = new Set();
  const fields = [...document.querySelectorAll('.ambient')];
  let enabled = true;
  try { enabled = localStorage.getItem('portfolio-ambient-motion') !== 'off'; } catch {}

  function sync() {
    for (const toggle of toggles) {
      toggle.setAttribute('aria-pressed', String(enabled && !reduced.matches));
      toggle.disabled = reduced.matches;
      toggle.textContent = reduced.matches ? 'Drift off (reduced motion)' : enabled ? 'Drift on' : 'Drift off';
    }
    for (const field of fields) {
      field.classList.toggle('drifting', enabled && !reduced.matches && !document.hidden && active.has(field));
    }
  }

  for (const field of fields) {
    const isStage = field.classList.contains('ambient-stage');
    const stagePositions = [[9,11],[22,17],[40,11],[60,14],[74,17],[89,10],[13,32],[86,30],[8,55],[92,57],[16,71],[85,70],[12,87],[31,87],[50,90],[71,86],[89,89],[24,44],[77,47],[32,75]];
    const count = isStage ? stagePositions.length : 16;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('i');
      const [x,y] = isStage ? stagePositions[i] : [5 + i * 53 % 91, 13 + i * 37 % 70];
      dot.style.setProperty('--x', x + '%');
      dot.style.setProperty('--y', y + '%');
      dot.style.setProperty('--size', (i % 5 === 0 ? 6 : 3 + i % 3) + 'px');
      dot.style.setProperty('--lift', (i % 2 ? -14 : 16) + 'px');
      if (i % 5 === 0) dot.classList.add('bright');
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
  } else {
    fields.forEach(field => active.add(field));
  }
  for (const toggle of toggles) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      enabled = !enabled;
      try { localStorage.setItem('portfolio-ambient-motion', enabled ? 'on' : 'off'); } catch {}
      sync();
    });
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
