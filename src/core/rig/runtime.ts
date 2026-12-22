/**
 * Shared browser-side behaviour for every mounted character: eyes follow the pointer, and
 * animation pauses while a character is scrolled out of view. One listener serves all of them.
 */
const hosts = new Set<HTMLElement>();
let queued = false;
let px = 0;
let py = 0;

function update() {
  queued = false;
  for (const el of hosts) {
    if (el.classList.contains("nexa-paused")) continue;
    const r = el.getBoundingClientRect();
    const dx = px - (r.left + r.width / 2);
    const dy = py - (r.top + r.height * 0.3);
    const d = Math.hypot(dx, dy) || 1;
    // Full deflection only when the pointer is some way off, so nearby movement stays subtle.
    const k = Math.min(1, d / 260);
    el.style.setProperty("--nx-gx", ((dx / d) * 2.6 * k).toFixed(2));
    el.style.setProperty("--nx-gy", ((dy / d) * 2.2 * k).toFixed(2));
  }
}

function onMove(e: PointerEvent) {
  px = e.clientX;
  py = e.clientY;
  if (queued) return;
  queued = true;
  requestAnimationFrame(update);
}

export function watchCharacter(el: HTMLElement): () => void {
  if (hosts.size === 0) window.addEventListener("pointermove", onMove, { passive: true });
  hosts.add(el);
  const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
    el.classList.toggle("nexa-paused", !entry.isIntersecting);
  });
  io?.observe(el);
  return () => {
    io?.disconnect();
    hosts.delete(el);
    if (hosts.size === 0) window.removeEventListener("pointermove", onMove);
  };
}
