'use strict';
(() => {
  const canvas = document.getElementById('orbit');
  if (!canvas || !window.ResizeObserver) return;
  const frame = canvas.closest('.orbital');
  const ctx = canvas.getContext('2d');
  if (!ctx || !frame) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.getElementById('orbit-motion');
  let paused = false;
  if (motionButton) motionButton.hidden = reduced.matches;
  motionButton?.addEventListener('click', () => {
    paused = !paused;
    motionButton.textContent = paused ? 'Play motion' : 'Pause motion';
    last = 0;
    go();
  });
  const TWO_PI = Math.PI * 2;
  const meshes = [
    {radius: 1.07, tube: .39, tilt: .02, phase: 0, style: 0},
    {radius: 1.66, tube: .022, tilt: .98, phase: .38, style: 1},
    {radius: 1.48, tube: .018, tilt: -.84, phase: .55, style: 2},
  ].map(mesh => {
    const longitudinal = mesh.style ? 90 : 68;
    const cross = mesh.style ? 2 : 18;
    const rings = Array.from({length: cross}, (_, j) => {
      const v = TWO_PI * j / cross;
      return Array.from({length: longitudinal}, (_, i) => {
        const u = TWO_PI * i / longitudinal;
        const rad = mesh.radius + mesh.tube * Math.cos(v);
        const y = rad * Math.sin(u), z = mesh.tube * Math.sin(v);
        return [(rad * Math.cos(u)), y * Math.cos(mesh.tilt) - z * Math.sin(mesh.tilt), y * Math.sin(mesh.tilt) + z * Math.cos(mesh.tilt)];
      });
    });
    return {...mesh, rings, longitudinal, cross};
  });
  const stars = Array.from({length: 70}, (_, i) => ({
    x: ((Math.sin(i * 83.53) * 7941) % 1 + 1) % 1,
    y: ((Math.sin(i * 37.73) * 5179) % 1 + 1) % 1,
    size: i % 13 === 0 ? 1.45 : .65
  }));
  let w = 0, h = 0, visible = true, animation = 0, last = 0, elapsed = 0;
  let px = 0, py = 0, x = 0, y = 0;
  function paint(time) {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.dataset.theme === 'light';
    const centerX = w * .505, centerY = h * .49;
    const scale = Math.min(w, h) * .277;
    ctx.fillStyle = isLight ? '#195a63' : '#9feaff';
    ctx.globalAlpha = isLight ? .22 : .39;
    for (const star of stars) ctx.fillRect(star.x * w, star.y * h, star.size, star.size);
    ctx.globalAlpha = 1;
    const pieces = [];
    for (const mesh of meshes) {
      const a = .78 + y * .21 + Math.sin(time * .62) * .12;
      const b = .28 + time * .24 + x * .25 + mesh.phase;
      const xa = Math.sin(a), xb = Math.cos(a), ya = Math.sin(b), yb = Math.cos(b);
      const points = mesh.rings.map(ring => ring.map(([x0,y0,z0]) => {
        const x1 = x0 * yb + z0 * ya, z1 = -x0 * ya + z0 * yb;
        const y2 = y0 * xb - z1 * xa, depth = y0 * xa + z1 * xb;
        const f = scale * 4.4 / (4.4 - depth);
        return [centerX + x1 * f, centerY + y2 * f, depth];
      }));
      for (let j = 0; j < mesh.cross; j++) {
        for (let i = 0; i < mesh.longitudinal; i++) {
          const point = points[j][i];
          pieces.push([point, points[j][(i+1)%mesh.longitudinal], mesh.style]);
          if (mesh.style === 0 && i % 2 === 0) pieces.push([point, points[(j+1)%mesh.cross][i], 3]);
        }
      }
    }
    const palette = isLight ? ['12,119,125','26,99,124','16,145,115','38,129,148'] : ['113,243,210','136,193,255','62,227,237','91,155,255'];
    pieces.sort((a,b) => a[0][2] + a[1][2] - b[0][2] - b[1][2]);
    for (const [a,b,k] of pieces) {
      const near = Math.max(0, Math.min(1, ((a[2]+b[2])/2+1.6)/3.3));
      ctx.strokeStyle = 'rgba('+palette[k]+','+(.13+near*(k===3?.43:.76)).toFixed(2)+')';
      ctx.lineWidth = k === 3 ? .55 : .8 + near * .4;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
  }
  function tick(now) {
    animation = 0;
    if (!visible || document.hidden || paused || reduced.matches) return;
    if (!last || now - last >= 29) {
      if (last) elapsed += Math.min(now - last, 60) / 1000;
      last = now;
      x += (px - x) * .075; y += (py - y) * .075;
      paint(elapsed);
    }
    go();
  }
  function go() {
    if (!animation && visible && !document.hidden && !paused && !reduced.matches) {
      animation = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const box = frame.getBoundingClientRect();
    w = Math.round(box.width); h = Math.round(box.height);
    if (!w || !h) return;
    const dpr = Math.min(1.7, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    paint(elapsed);
    frame.classList.add('orbit-ready');
    go();
  }
  new ResizeObserver(resize).observe(frame);
  if (window.IntersectionObserver) new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;last = 0;go();
  }).observe(frame);
  new MutationObserver(() => paint(elapsed)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  reduced.addEventListener('change', () => {if (motionButton) motionButton.hidden = reduced.matches;last = 0;paint(elapsed);go();});
  document.addEventListener('visibilitychange', () => {last = 0;go();});
  frame.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch') return;
    const rect = frame.getBoundingClientRect();
    px = 2 * (event.clientX - rect.x) / rect.width - 1;
    py = 2 * (event.clientY - rect.y) / rect.height - 1;
  });
  frame.addEventListener('pointerleave', () => {px = 0;py = 0;});
})();
