// Turns the cards of Music Wrapped: taps, swipes, keys and the two arrows. All movement is CSS, so a turn can be interrupted at any moment.
import { paint } from './paint.js';
import { LOOKS } from './looks.js';
export const mount = (root, { calm = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) => {
  if (!root || root.dataset.live) return;
  root.dataset.live = '1';
  const cards = [...root.querySelectorAll('.card')], dots = [...root.querySelectorAll('.dots i')], [prev, next] = root.querySelectorAll('.turn');
  const art = paint(root.querySelector('canvas'), LOOKS[0], { calm });
  let at = -1, count = 0;
  const go = n => {
    n = Math.max(0, Math.min(cards.length - 1, n));
    if (n === at) return;
    at = n;
    cards.forEach((c, i) => { c.classList.toggle('on', i === n); c.inert = i !== n; });
    dots.forEach((d, i) => d.classList.toggle('full', i <= n));
    prev.disabled = n === 0; next.disabled = n === cards.length - 1;
    root.style.setProperty('--hi', LOOKS[n].ink); art.to(LOOKS[n]);
    tally(cards[n].querySelector('[data-count]'));
  };
  /* counts up to a figure; the real text is always the last thing written */
  const tally = el => {
    cancelAnimationFrame(count);
    root.querySelectorAll('[data-count]').forEach(e => { e.textContent = (+e.dataset.count).toLocaleString('en-GB'); });
    if (!el || calm) return;
    const t0 = performance.now(), end = +el.dataset.count;
    const step = now => { const p = Math.min(1, Math.max(0, now - t0) / 1100); el.textContent = Math.round(end * (1 - (1 - p) ** 4)).toLocaleString('en-GB'); if (p < 1 && root.isConnected) count = requestAnimationFrame(step); };
    step(t0);
  };
  prev.onclick = () => go(at - 1); next.onclick = () => go(at + 1);
  let down = null;
  root.addEventListener('pointerdown', e => { down = e.isPrimary && !e.button && !e.target.closest('a, button') ? { x: e.clientX, y: e.clientY } : null; });
  root.addEventListener('pointerup', e => {
    if (!down || !e.isPrimary) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y, r = root.getBoundingClientRect();
    down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
    else if (Math.hypot(dx, dy) < 12) go(at + (e.clientX - r.left < r.width / 3 ? -1 : 1));
  });
  root.addEventListener('pointercancel', () => { down = null; });
  const keys = new AbortController();
  addEventListener('keydown', e => {
    if (!root.isConnected) return keys.abort(); // put back on the desk
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === ' ' && !e.target.closest?.('a, button')) { e.preventDefault(); go(at + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
  }, { signal: keys.signal });
  go(0);
};
