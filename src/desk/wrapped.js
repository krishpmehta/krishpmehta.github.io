// Made by site_deck.py in the vault (AIOS/Systems/Wrapped). Change it there.
// Turns the pages of a deck: keys, taps, swipes, the buttons, or the address.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const glide = 'cubic-bezier(.32,.72,0,1)', rise = 'cubic-bezier(.22,1,.36,1)';

/* a sheet of paper: hinged on the right, its free edge lifts a little on the way and lies flat when it lands.
   .leaf travels with it and carries the soft fold and the shadow it casts */
const leaf = (host, top, on, play, ms = 620) => {
  const fold = host.appendChild(Object.assign(document.createElement('div'), { className: 'leaf' }));
  const away = { transform: 'perspective(1700px) translateX(100%) rotateY(13deg)' }, flat = { transform: 'perspective(1700px) translateX(0%) rotateY(0deg)' };
  const way = on ? [away, flat] : [flat, away];
  play(top, way, ms, 0, glide);
  play(fold, way, ms, 0, glide);
  play(fold, on ? [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1 }], ms, 0, 'linear');
  return () => fold.remove();
};

const mount = root => {
  if (!root || root.dataset.live) return;
  root.dataset.live = '1';
  const all = [...root.querySelectorAll('.shell')], foot = root.querySelector('.foot');
  const name = s => '#' + (s.id || s.dataset.s), wanted = () => Math.max(0, all.findIndex(s => name(s) === location.hash));
  let at = wanted(), settle = null; // the page turns first, the address follows

  const go = n => { n = Math.max(0, Math.min(all.length - 1, n)); turn(n); try { history.replaceState(history.state, '', name(all[n])); } catch {} }; // the back button leaves the deck, it does not leaf through it

  /* every page is laid out in advance, one in each idle moment, so no turn has to wait for it */
  const later = window.requestIdleCallback ?? (f => setTimeout(f, 60));
  const ready = () => {
    if (!root.isConnected) return;
    if (settle || root.closest('.turning')) return void setTimeout(ready, 400); // not while a page is turning
    const next = all.map((s, i) => [Math.abs(i - at), s]).filter(([, s]) => !s.classList.contains('laid')).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (next) { next.classList.add('laid'); later(ready); }
  };

  /* one page to the next. settle() ends a turn at once, so fast tapping never piles up */
  const turn = n => {
    if (n === at) return; // also the address catching up with a turn already under way
    settle?.();
    const from = all[at], to = all[n], last = all.length - 1, held = document.activeElement, focus = from.contains(held) && held === from.querySelector('.nav').firstElementChild ? 'firstElementChild' : from.contains(held) && 'lastElementChild';
    const on = n > at && !(at === 0 && n === last) || at === last && n === 0; // forwards, also from the last page to the first
    const sheet = root.closest('.broadsheet') ?? document.scrollingElement;
    if (sheet.scrollTop) sheet.scrollTo(0, 0); // asked before anything changes, or the browser would lay the page out twice
    at = n;
    all.forEach(s => { s.classList.toggle('on', s === to); });
    foot?.classList.toggle('on', n === last);
    if (focus) to.querySelector('.nav')[focus].focus({ preventScroll: true });
    if (calm.matches) return;
    from.classList.add('out');
    const anims = [], undo = [];
    const play = (el, frames, duration, delay = 0, easing = rise) => { const a = el.animate(frames, { duration, delay, easing, fill: 'both' }); anims.push(a); return a; };
    const turnTools = { play, undo };
    const end = morph(from, to, turnTools) ?? slide(from, to, on, turnTools);
    let over = false;
    settle = () => {
      if (over) return;
      over = true; settle = null;
      from.classList.remove('out');
      anims.forEach(a => a.cancel());
      undo.forEach(f => f());
    };
    const mine = settle;
    setTimeout(() => Promise.allSettled(anims.map(a => a.finished)).then(mine), end); // never cuts a late animation short
  };

  /* the new page slides over the old one, then its contents arrive */
  const slide = (from, to, on, { play, undo }) => {
    const top = on ? to : from, below = on ? from : to;
    top.style.zIndex = 2; undo.push(() => { top.style.zIndex = ''; });
    const here = { transform: 'none' }, left = { transform: 'translateX(-24%)' };
    // only moves and fades: the graphics card does those without redrawing the page
    const shade = below.appendChild(Object.assign(document.createElement('div'), { className: 'shade' })); undo.push(() => shade.remove());
    undo.push(leaf(top.parentNode, top, on, play));
    play(below, on ? [here, left] : [left, here], 620, 0, glide);
    play(shade, on ? [{ opacity: 0 }, { opacity: .3 }] : [{ opacity: .3 }, { opacity: 0 }], 620, 0, glide);
    if (on) arrive(to, play, undo);
    return on ? 1500 : 640;
  };

  const arrive = (page, play, undo) => {
    [...page.querySelector('.content').children].forEach((el, i) => play(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 560, 60 + i * 60));
    page.querySelectorAll('.barrow i').forEach((el, i, l) => play(el, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 700, 200 + i * Math.min(45, 400 / l.length)));
    page.querySelectorAll('.col i').forEach((el, i) => play(el, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 640, 240 + i * 18));
    page.querySelectorAll('.stack i').forEach((el, i) => play(el, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 640, 300 + i * 110));
    page.querySelectorAll('.pie .slice').forEach((el, i) => play(el, [{ opacity: 0 }, { opacity: 1 }], 400, 240 + i * 25));
    const num = page.querySelector('.number')?.firstChild;
    if (num?.nodeType === 3 && /^[\d.,]+%?$/.test(num.data)) count(num, undo);
  };

  /* counts up to the figure on the page */
  const count = (node, undo) => {
    const text = node.data, value = parseFloat(text.replace(/,/g, '')), places = (text.match(/\.(\d+)/)?.[1] ?? '').length, tail = text.endsWith('%') ? '%' : '';
    const t0 = performance.now() + 180, box = node.parentNode;
    let live = true;
    // a box of fixed size: the browser then redraws the figure alone, not the whole sheet
    Object.assign(box.style, { width: box.offsetWidth + 'px', height: box.offsetHeight + 'px', contain: 'size layout' });
    undo.push(() => { live = false; node.data = text; box.removeAttribute('style'); });
    const tick = now => {
      if (!live) return;
      const p = Math.min(1, Math.max(0, (now - t0) / 900)), v = value * (1 - (1 - p) ** 4);
      node.data = p === 1 ? text : v.toFixed(places) + tail;
      if (p < 1) requestAnimationFrame(tick);
    };
    tick(performance.now());
  };

  /* the bars swing round like clock hands and widen into the slices of the pie, and back */
  const morph = (from, to, { play, undo }) => {
    const bars = from.querySelector('.bars.keyed') ?? to.querySelector('.bars.keyed'), pie = from.querySelector('.pie') ?? to.querySelector('.pie');
    if (!bars || !pie || from.contains(bars) === from.contains(pie)) return null;
    const bend = from.contains(bars), box = pie.getBoundingClientRect(), k = pie.viewBox.baseVal.width / box.width;
    const [cx, cy, r] = pie.dataset.c.split(' ').map(Number), N = 32;
    const rows = [...bars.querySelectorAll('i')], slices = [...pie.querySelectorAll('.slice')];
    const shapes = slices.map((el, i) => {
      const b = rows[i].getBoundingClientRect(), [a0, a1] = el.dataset.a.split(' ').map(Number);
      return { el, d: el.getAttribute('d'), x: (b.left - box.left) * k, y: (b.top + b.height / 2 - box.top) * k, w: b.width * k, h: b.height * k, mid: (a0 + a1) / 2, half: (a1 - a0) / 2 };
    });
    const gap = 14, each = 820, total = each + gap * (shapes.length - 1), mix = (a, b, q) => a + (b - a) * q;
    const draw = ms => shapes.forEach((s, i) => {
      const t = Math.min(1, Math.max(0, (ms - i * gap) / each)), p = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, q = bend ? p : 1 - p;
      // u runs along the hand, v across it; the left end of the bar becomes the tip of the slice
      const x = mix(s.x, cx, q), y = mix(s.y, cy, q), a = mix(Math.PI / 2, s.mid, q), sin = Math.sin(a), cos = Math.cos(a), pts = [];
      const add = (u, v) => pts.push(`${(x + u * sin + v * cos).toFixed(2)} ${(y - u * cos + v * sin).toFixed(2)}`);
      add(0, mix(-s.h / 2, 0, q));
      for (let j = 0; j <= N; j++) { const g = s.half * (2 * j / N - 1); add(mix(s.w, r * Math.cos(g), q), mix(s.h * (j / N - .5), r * Math.sin(g), q)); }
      add(0, mix(s.h / 2, 0, q));
      s.el.setAttribute('d', 'M' + pts.join('L') + 'Z');
    });
    let live = true, t0;
    const tick = now => { if (!live) return; t0 ??= now; draw(now - t0); if (now - t0 < total) requestAnimationFrame(tick); };
    // the page with the pie lies on top and lets the other one show through
    const top = bend ? to : from, under = bend ? from : to;
    top.style.zIndex = 2; top.style.background = 'none'; bars.classList.add('ghost');
    undo.push(() => { live = false; top.style.zIndex = top.style.background = ''; bars.classList.remove('ghost'); shapes.forEach(s => s.el.setAttribute('d', s.d)); });
    draw(0); requestAnimationFrame(tick);
    const show = [{ opacity: 0 }, { opacity: 1 }], hide = [{ opacity: 1 }, { opacity: 0 }];
    const words = page => page.querySelectorAll('.top, .content > :not(.viz, .kick), .barrow span, .barrow b, .nav, .lab');
    words(from).forEach(el => play(el, hide, 220, 0, 'ease-out'));
    words(to).forEach(el => play(el, show, 320, el.matches('.lab, .barrow *') ? total - 260 : el.matches('h1, h2') ? 520 : 160, 'ease-out'));
    return total + 160;
  };

  const gone = new AbortController(), listen = { signal: gone.signal };
  const here = () => root.isConnected || gone.abort(); // put down with the paper
  addEventListener('hashchange', () => { if (here()) turn(wanted()); }, listen);
  addEventListener('keydown', k => {
    if (!here() || k.key === ' ' && k.target.closest?.('a, button')) return;
    if (k.altKey || k.ctrlKey || k.metaKey) return;
    if (k.key === 'ArrowRight' || k.key === ' ') { k.preventDefault(); go(at + 1); }
    if (k.key === 'ArrowLeft') go(at - 1);
  }, listen);
  root.addEventListener('click', ev => {
    const a = ev.target.closest('a.btn');
    if (a) { ev.preventDefault(); ev.stopPropagation(); go(all.findIndex(s => name(s) === a.hash)); }
  });
  all.forEach(s => s.querySelector('.content').addEventListener('click', ev => { if (String(getSelection())) return; const b = s.getBoundingClientRect(); go(at + (ev.clientX - b.left < b.width / 3 ? -1 : 1)); }));
  let p = null;
  root.addEventListener('touchstart', t => { p = t.touches.length === 1 ? t.touches[0] : null; }, { passive: true });
  root.addEventListener('touchend', t => {
    if (!p) return;
    const q = t.changedTouches[0], x = q.clientX - p.clientX, y = q.clientY - p.clientY;
    p = null;
    if (Math.abs(x) > 50 && Math.abs(x) > 1.5 * Math.abs(y)) go(at + (x < 0 ? 1 : -1));
  });
  all.forEach((s, i) => s.classList.toggle('on', i === at));
  foot?.classList.toggle('on', at === all.length - 1);
  later(ready);
};

/* the front page and a deck lie on the same sheet, and turn like its pages. next: what goes on it */
let finish = null;
const turnTo = (sheet, next) => {
  finish?.();
  const old = sheet.firstElementChild, on = next.matches('.wrapped'), y = sheet.scrollTop;
  const flat = calm.matches || !old || on === old.matches('.wrapped');
  if (flat) sheet.replaceChildren(next); else sheet.append(next);
  if (y) sheet.scrollTo(0, 0);
  if (on) mount(next);
  if (flat) return;
  const anims = [], play = (el, frames, duration, delay, easing) => { const a = el.animate(frames, { duration, delay, easing, fill: 'both' }); anims.push(a); return a; };
  const top = on ? next : old, below = on ? old : next, here = { transform: 'none' }, back = { transform: 'translateX(-24%)' };
  old.style.translate = `0 ${-y}px`; old.inert = true; top.style.zIndex = 2; // the old page stays where it was scrolled to
  sheet.classList.add('turning');
  const fold = leaf(sheet, top, on, play);
  play(below, on ? [here, back] : [back, here], 620, 0, glide);
  const end = finish = () => {
    if (finish !== end) return;
    finish = null; old.remove(); fold(); top.style.zIndex = ''; sheet.classList.remove('turning'); anims.forEach(a => a.cancel());
  };
  Promise.allSettled(anims.map(a => a.finished)).then(end);
};
export { mount, turnTo };
