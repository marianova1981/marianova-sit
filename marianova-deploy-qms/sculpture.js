// Interactive 3D Studio Nova Controller:
// Smooth spring-damped 3D perspective tilt (rotateX/rotateY/rotateZ), specular sheen tracking,
// drag & slider rotation, and scroll-linked parallax on the real 3D-rendered Nova sculpture.
function mountSculpture(stageEl, dial) {
  const wrap = document.getElementById('nova3d');
  const sheen = document.getElementById('novaSheen');
  const degEl = document.getElementById('deg');
  if (!stageEl || !wrap) return () => {};

  let frame = 0, alive = true, drag = null;
  let targetX = 0, targetY = 0, curX = 0, curY = 0, scrollRatio = 0;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onScroll() {
    scrollRatio = Math.min(1.2, (window.scrollY || 0) / Math.max(window.innerHeight || 800, 1));
  }

  function apply() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    const dialVal = dial ? Number(dial.value) : 50;
    const spinZ = (dialVal - 50) * 1.8 + scrollRatio * 18;
    const rotY = curX * 18;
    const rotX = -curY * 15;
    const scale = 1 - scrollRatio * 0.06;

    wrap.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${spinZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    if (sheen) {
      sheen.style.setProperty('--mx', `${(50 + curX * 32).toFixed(1)}%`);
      sheen.style.setProperty('--my', `${(50 + curY * 32).toFixed(1)}%`);
    }
    if (degEl) {
      const deg = ((Math.round(spinZ) % 360) + 360) % 360;
      degEl.textContent = String(deg).padStart(3, '0') + '°';
    }
  }

  function tick() {
    if (!alive) return;
    apply();
    frame = requestAnimationFrame(tick);
  }

  const onMove = e => {
    const r = stageEl.getBoundingClientRect();
    if (r.width && r.height) {
      targetX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    }
    if (drag && dial) {
      dial.value = Math.min(100, Math.max(0, drag[1] + (e.clientX - drag[0]) * 0.35));
    }
  };
  const onDown = e => {
    if (dial) {
      drag = [e.clientX, Number(dial.value)];
      try { stageEl.setPointerCapture(e.pointerId); } catch {}
    }
  };
  const onUp = () => { drag = null; };
  const onLeave = () => { targetX = 0; targetY = 0; };

  stageEl.addEventListener('pointermove', onMove);
  stageEl.addEventListener('pointerdown', onDown);
  stageEl.addEventListener('pointerup', onUp);
  stageEl.addEventListener('pointercancel', onUp);
  stageEl.addEventListener('pointerleave', onLeave);
  window.addEventListener('scroll', onScroll, { passive: true });
  if (dial) dial.oninput = apply;

  onScroll();
  apply();
  if (!reduced) frame = requestAnimationFrame(tick);

  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    stageEl.removeEventListener('pointermove', onMove);
    stageEl.removeEventListener('pointerdown', onDown);
    stageEl.removeEventListener('pointerup', onUp);
    stageEl.removeEventListener('pointercancel', onUp);
    stageEl.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('scroll', onScroll);
  };
}
