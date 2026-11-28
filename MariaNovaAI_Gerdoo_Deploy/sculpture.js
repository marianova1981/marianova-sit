"use strict";

function mountSculpture(stage) {
  const viewport = stage.querySelector(".crystal-window");
  const picture = stage.querySelector(".crystal-picture");
  const yawControl = stage.querySelector('[data-angle="yaw"]');
  const pitchControl = stage.querySelector('[data-angle="pitch"]');
  const reset = stage.querySelector("[data-crystal-reset]");
  const controller = new AbortController();
  const { signal } = controller;
  const clamp = value => Math.round(Math.max(-24, Math.min(24, value)));
  let start = null;

  function rotate(yaw, pitch) {
    yawControl.value = clamp(yaw);
    pitchControl.value = clamp(pitch);
    picture.style.setProperty("--yaw", yawControl.value + "deg");
    picture.style.setProperty("--pitch", pitchControl.value + "deg");
  }

  for (const control of [yawControl, pitchControl]) {
    control.addEventListener("input", () => rotate(Number(yawControl.value), Number(pitchControl.value)), { signal });
  }
  viewport.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: Number(yawControl.value), pitch: Number(pitchControl.value) };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("is-dragging");
  }, { signal });
  viewport.addEventListener("pointermove", event => {
    if (start?.id !== event.pointerId) return;
    rotate(start.yaw + (event.clientX - start.x) * .28, start.pitch - (event.clientY - start.y) * .28);
  }, { signal });
  viewport.addEventListener("lostpointercapture", () => {
    start = null;
    viewport.classList.remove("is-dragging");
  }, { signal });
  reset.addEventListener("click", () => rotate(0, 0), { signal });
  return () => controller.abort();
}

function mountReel(runway) {
  const sticky = runway.querySelector(".reel-sticky");
  const viewport = runway.querySelector(".reel-viewport");
  const slides = [...runway.querySelectorAll("[data-slide]")];
  const choices = [...runway.querySelectorAll("[data-select-slide]")];
  const desktop = window.matchMedia("(min-width: 960px) and (min-height: 640px)");
  const controller = new AbortController();
  const { signal } = controller;
  let current = 0;
  let touchStart = null;
  let frame = 0;

  function activate(index) {
    const next = (index + slides.length) % slides.length;
    if (next === current) return;
    viewport.dataset.direction = index < current ? "backward" : "forward";
    current = next;
    slides.forEach((slide, position) => {
      const active = position === next;
      slide.classList.toggle("is-current", active);
      slide.inert = !active;
      if (active) slide.removeAttribute("aria-hidden");
      else slide.setAttribute("aria-hidden", "true");
      choices[position].setAttribute("aria-pressed", String(active));
    });
  }

  function scrollRange() {
    const top = runway.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(sticky).top);
    return { top, distance: runway.offsetHeight - sticky.offsetHeight };
  }

  function select(index) {
    activate(index);
    if (!desktop.matches) return;
    const { top, distance } = scrollRange();
    if (distance > 0) window.scrollTo({ top: top + distance * current / (slides.length - 1), behavior: "instant" });
  }

  function watchScroll() {
    if (!desktop.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const { top, distance } = scrollRange();
      if (distance <= 0) return;
      const progress = Math.max(0, Math.min(1, (window.scrollY - top) / distance));
      const index = Math.round(progress * (slides.length - 1));
      if (viewport.contains(document.activeElement) && document.activeElement !== viewport && index !== current) {
        viewport.focus({ preventScroll: true });
      }
      activate(index);
    });
  }

  choices.forEach((button, index) => button.addEventListener("click", () => select(index), { signal }));
  for (const arrow of runway.querySelectorAll("[data-step]")) {
    arrow.addEventListener("click", () => select(current + Number(arrow.dataset.step)), { signal });
  }
  runway.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const nextKey = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    event.preventDefault();
    select(current + (event.key === nextKey ? 1 : -1));
  }, { signal });
  viewport.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) { touchStart = null; return; }
    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { signal, passive: true });
  viewport.addEventListener("touchend", event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
    const forward = document.documentElement.dir === "rtl" ? dx > 0 : dx < 0;
    select(current + (forward ? 1 : -1));
  }, { signal, passive: true });
  viewport.addEventListener("touchcancel", () => { touchStart = null; }, { signal, passive: true });
  window.addEventListener("scroll", watchScroll, { signal, passive: true });
  window.addEventListener("resize", watchScroll, { signal, passive: true });
  return () => { controller.abort(); cancelAnimationFrame(frame); };
}
