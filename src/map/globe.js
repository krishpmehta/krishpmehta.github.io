// The desk globe, close up: it turns slowly on its own, and the moment you take hold it's yours, one to one, then it drifts on again.
// Drag it, swipe it, or use a trackpad, a mouse wheel or the arrow keys; a pin opens that place's photos.
import * as T from 'three';
import { paintEarth } from './earth.js';

const ink = '#191714';
let paper; // painted once, kept for the next time the globe is opened
/* paints it before anyone asks, so the first open does not stall; a phone's globe is small enough for half the size */
export const prime = (max = 4096) => { if (!paper) { const n = Math.min(innerWidth <= 760 ? 2048 : 4096, max); paper = document.createElement('canvas'); paper.width = n; paper.height = n / 2; paintEarth(paper.getContext('2d'), n, n / 2); } };
/* a point on the sphere, matching how three wraps a picture round it */
const at = (lat, lon) => { const f = (lon + 180) / 360 * Math.PI * 2, t = (90 - lat) / 180 * Math.PI; return new T.Vector3(-Math.cos(f) * Math.sin(t), Math.cos(t), Math.sin(f) * Math.sin(t)); };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const clampP = p => Math.max(-1.2, Math.min(1.2, p));

export const mount = async (root, { calm = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) => {
  const wrap = root?.querySelector('.globe');
  if (!wrap || root.dataset.globe) return;
  root.dataset.globe = 'on';
  await Promise.all(['italic 500 40px "Playfair Display Variable"'].map(f => document.fonts.load(f))).catch(() => {});
  const cv = document.createElement('canvas');
  cv.tabIndex = 0;
  cv.setAttribute('aria-label', 'A globe with a pin for every place. Drag it, or use the arrow keys, to turn it.');
  let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { return; }
  wrap.append(cv);
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  prime(R.capabilities.maxTextureSize);

  const S = new T.Scene(), C = new T.PerspectiveCamera(28, 1, .1, 20);
  const D = 4.35, FILL = 1 / (Math.sqrt(D * D - 1) * Math.tan(14 * Math.PI / 180)); // how much of the canvas the globe's radius fills
  C.position.set(0, 0, D);
  const sun = new T.DirectionalLight('#fff3df', 2.6); sun.position.set(-2.4, 2.2, 3);
  S.add(new T.AmbientLight('#cfd6de', 1.25), sun);
  /* flat bands of light and shade, like the desk, rather than a smooth gradient */
  const bands = new T.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, T.RedFormat);
  bands.minFilter = bands.magFilter = T.NearestFilter; bands.needsUpdate = true;
  const toon = o => new T.MeshToonMaterial({ gradientMap: bands, ...o });
  const map = new T.CanvasTexture(paper); map.colorSpace = T.SRGBColorSpace; map.anisotropy = R.capabilities.getMaxAnisotropy();
  const tilt = new T.Group(), spin = new T.Group();
  tilt.add(spin); S.add(tilt);
  const ball = new T.SphereGeometry(1, 128, 80);
  spin.add(new T.Mesh(ball, toon({ map })));
  const rim = new T.Mesh(ball, new T.MeshBasicMaterial({ color: ink, side: T.BackSide })); rim.scale.setScalar(1.018); S.add(rim);

  /* a pin: an ink stem, a red head with an ink edge, a gold ring at its foot when picked, and a larger hidden ball to hit */
  const inkM = new T.MeshBasicMaterial({ color: ink }), edgeM = new T.MeshBasicMaterial({ color: ink, side: T.BackSide }), red = toon({ color: '#c4342b' }), hitM = new T.MeshBasicMaterial({ visible: false });
  const stemG = new T.CylinderGeometry(.007, .007, .03, 8).translate(0, .015, 0), headG = new T.SphereGeometry(.03, 20, 14), ringG = new T.RingGeometry(.034, .06, 40).rotateX(-Math.PI / 2), hitG = new T.SphereGeometry(.085, 8, 6), up = new T.Vector3(0, 1, 0);
  const trips = [...root.querySelectorAll('template.trip')], stage = root.querySelector('.stage'), w = new T.Vector3();
  const pins = trips.map(tp => {
    const d = tp.dataset, lat = +d.lat, lon = +d.lon, n = at(lat, lon), g = new T.Group();
    g.position.copy(n); g.quaternion.setFromUnitVectors(up, n);
    const head = new T.Mesh(headG, red), edge = new T.Mesh(headG, edgeM), ring = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: '#f0a63c', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), hit = new T.Mesh(hitG, hitM);
    head.position.y = edge.position.y = .045; // close to the ground, so seen from the side it still sits on the place edge.scale.setScalar(1.32); ring.position.y = .002; hit.position.y = .04;
    g.add(new T.Mesh(stemG, inkM), edge, head, ring, hit); spin.add(g);
    /* for the keyboard: a hidden button per place; focus turns the globe to it */
    const go = document.createElement('button');
    go.type = 'button'; go.className = 'go'; go.textContent = `${d.name}: see the photos`;
    stage.append(go);
    return { tp, d, g, head, ring, hit, lat, n, s: 1, go };
  });
  const tag = document.createElement('span'); tag.className = 'tag'; tag.hidden = true; stage.append(tag);

  /* where it is pointing: starts on the Atlantic between the two, a little from above */
  let yaw = -Math.atan2(at(46, -40).x, at(46, -40).z), pitch = .5, vy = 0, vp = 0, goal = null, auto = 0, touched = -1e5, hover = null, keyed = null, open = null, drag = null, last = '', size = 0;
  const face = o => {
    const a = Math.atan2(o.n.x, o.n.z);
    goal = { yaw: yaw + turn(-a - yaw), pitch: clampP(o.lat * Math.PI / 180) };
    vy = vp = 0;
    if (calm) { yaw = goal.yaw; pitch = goal.pitch; goal = null; }
  };
  /* where a pin's head is on the screen, in page pixels */
  const onScreen = o => { o.head.getWorldPosition(w).project(C); const r = cv.getBoundingClientRect(); return [r.left + (w.x + 1) / 2 * r.width, r.top + (1 - w.y) / 2 * r.height]; };
  pins.forEach(o => {
    o.go.onfocus = () => { keyed = o; face(o); };
    o.go.onblur = () => { if (keyed === o) keyed = null; };
    o.go.onclick = () => show(o);
  });

  /* ---- the photos: a pin opens its place, and its pictures fly out of it into a gallery you scroll ---- */
  const ease = 'cubic-bezier(.2,.9,.25,1.04)';
  let view = null;
  const show = async o => {
    if (open) return;
    open = o; face(o); hover = null; tag.hidden = true;
    if (!calm) await new Promise(r => { const t0 = performance.now(), wait = () => (!goal || performance.now() - t0 > 700) ? r() : requestAnimationFrame(wait); wait(); });
    if (open !== o) return;
    const [px, py] = onScreen(o);
    view = document.createElement('section');
    view.className = 'trip-view'; view.setAttribute('aria-label', `Photos from ${o.d.name}`); view.tabIndex = -1;
    const top = document.createElement('header'), h = document.createElement('h2'), when = document.createElement('p'), back = document.createElement('button');
    h.textContent = o.d.name; when.className = 'when'; when.textContent = o.d.when;
    back.type = 'button'; back.className = 'back'; back.textContent = 'Back to the globe';
    top.append(h, when); if (o.d.note) { const n = document.createElement('p'); n.className = 'note'; n.textContent = o.d.note; top.append(n); }
    top.append(back);
    const grid = document.createElement('div'); grid.className = 'gallery';
    grid.append(o.tp.content.cloneNode(true));
    const photos = [...grid.querySelectorAll('.ph')];
    if (!photos.length) { const n = document.createElement('p'); n.className = 'none'; n.textContent = 'Photos to come.'; grid.append(n); }
    view.append(top, grid);
    back.onclick = hide;
    root.append(view); root.classList.add('open');
    view.focus({ preventScroll: true }); // so the arrow keys and Page Down scroll it
    if (calm) return;
    view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    [top, ...photos, ...grid.querySelectorAll('.none')].forEach((el, k) => {
      const r = el.getBoundingClientRect(); if (r.top > innerHeight) return;
      el.animate([{ transform: `translate(${px - r.left - r.width / 2}px,${py - r.top - r.height / 2}px) scale(.06)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 560, delay: 40 + k * 28, easing: ease, fill: 'backwards' });
    });
  };
  const hide = () => {
    if (!open || !view) return;
    const o = open, v = view; view = null;
    const done = () => { v.remove(); root.classList.remove('open'); open = null; touched = performance.now(); const a = document.activeElement; if (!a || a === document.body || !a.isConnected) (keyed === o ? o.go : cv).focus({ preventScroll: true }); };
    if (calm) return done();
    v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = done;
    root.classList.remove('open');
  };
  /* Escape goes back to the globe, not out of the whole view */
  const keys = e => {
    if (!root.isConnected) return removeEventListener('keydown', keys, true);
    if (view && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); }
  };
  addEventListener('keydown', keys, true);

  const grip = () => 1 / (cv.clientWidth / 2 * FILL); // radians per pixel, so the spot under the pointer stays under it
  const ray = new T.Raycaster(), m = new T.Vector2();
  const pinAt = e => {
    const r = cv.getBoundingClientRect();
    m.set((e.clientX - r.left) / r.width * 2 - 1, (r.top - e.clientY) / r.height * 2 + 1);
    ray.setFromCamera(m, C);
    for (const h of ray.intersectObjects(pins.map(o => o.hit), false)) { const o = pins.find(o => o.hit === h.object); o.g.getWorldPosition(w); if (w.z > .3) return o; }
    return null;
  };
  cv.onpointerdown = e => {
    if (e.button || open) return;
    cv.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, id: e.pointerId, s: [] };
    goal = null; vy = vp = 0; cv.classList.add('grab'); root.classList.add('used');
  };
  cv.onpointermove = e => {
    if (drag && e.pointerId === drag.id) {
      /* one to one: the spot under your finger stays under it */
      const now = performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = grip();
      yaw += dx * k; pitch = clampP(pitch + dy * k);
      drag.s.push([now, yaw, pitch]); while (drag.s.length > 2 && now - drag.s[0][0] > 90) drag.s.shift();
      drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = now; touched = now;
    } else if (!open) { hover = pinAt(e); cv.classList.toggle('pin', !!hover); }
  };
  cv.onpointerup = cv.onpointercancel = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), tap = drag.moved < (e.pointerType === 'touch' ? 10 : 6) && e.type === 'pointerup', a = drag.s[0];
    /* let go while moving and it carries on a little; held still first and it stays put */
    if (a && now - drag.t < 60 && now - a[0] > 8) { vy = (yaw - a[1]) / ((now - a[0]) / 1000); vp = (pitch - a[2]) / ((now - a[0]) / 1000); const m = Math.hypot(vy, vp); if (m > 4) { vy *= 4 / m; vp *= 4 / m; } } else vy = vp = 0;
    touched = now;
    drag = null; cv.classList.remove('grab');
    if (tap) { const o = pinAt(e); if (o) show(o); }
  };
  cv.onpointerleave = () => { hover = null; cv.classList.remove('pin'); };
  /* a trackpad turns it with two fingers, sideways and up and down; a mouse wheel spins it round */
  cv.addEventListener('wheel', e => {
    if (open) return;
    e.preventDefault();
    const px = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1, wheel = !e.deltaX && Math.abs(e.deltaY) >= 40 && Number.isInteger(e.deltaY), k = grip();
    goal = null; vy = vp = 0; touched = performance.now(); root.classList.add('used');
    if (wheel) yaw += e.deltaY * px * k * .5;
    else { yaw -= e.deltaX * px * k; pitch = clampP(pitch - e.deltaY * px * k); }
  }, { passive: false });
  cv.onkeydown = e => {
    const d = { ArrowLeft: [-.45, 0], ArrowRight: [.45, 0], ArrowUp: [0, -.3], ArrowDown: [0, .3] }[e.key];
    if (!d) return;
    e.preventDefault(); root.classList.add('used');
    const g = goal ?? { yaw, pitch };
    goal = { yaw: g.yaw + d[0], pitch: clampP(g.pitch + d[1]) }; touched = performance.now();
    if (calm) { yaw = goal.yaw; pitch = goal.pitch; goal = null; }
  };

  const fit = () => { size = wrap.clientWidth; if (size) { R.setSize(size, size, false); last = ''; } };
  const ro = new ResizeObserver(fit); ro.observe(wrap); fit();
  let prev = performance.now();
  const loop = now => {
    if (!cv.isConnected) { ro.disconnect(); map.dispose(); R.dispose(); R.forceContextLoss(); return; } // the view was closed
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    /* yours while you hold it and for a moment after; over a pin it slows so you can catch it; then it drifts on, easing in */
    const want = calm || drag || open || now - touched < 1600 ? 0 : hover || keyed ? .25 : 1;
    auto = want < auto ? want : auto + (want - auto) * (1 - Math.exp(-dt * 1.2));
    if (goal && !drag) {
      const e = 1 - Math.exp(-dt * 6);
      yaw += (goal.yaw - yaw) * e; pitch += (goal.pitch - pitch) * e;
      if (Math.abs(goal.yaw - yaw) + Math.abs(goal.pitch - pitch) < 1e-4) goal = null;
    } else if (!drag) {
      yaw += vy * dt; pitch = clampP(pitch + vp * dt);
      const f = Math.exp(-dt * 4); vy *= f; vp *= f;
      yaw += auto * .22 * dt;
    }
    spin.rotation.y = yaw; tilt.rotation.x = pitch; tilt.updateMatrixWorld();
    for (const o of pins) {
      const s = o === open ? 1.3 : o === hover || o === keyed ? 1.2 : 1;
      o.s += (s - o.s) * (calm ? 1 : 1 - Math.exp(-dt * 12));
      const side = Math.max(0, Math.min(1, (o.g.getWorldPosition(w).z - .2) / .3)); // towards the edge a pin sinks in, so none floats past it
      o.g.scale.setScalar(o.s * side); o.g.visible = side > 0; o.ring.material.opacity = Math.min(1, (o.s - 1) / .3);
    }
    /* the name tag follows the pin being pointed at */
    const named = !open && (hover ?? keyed);
    if (named && named.g.visible) { const [x, y] = onScreen(named), r = stage.getBoundingClientRect(); tag.textContent = named.d.name; tag.style.translate = `${x - r.left}px ${y - r.top}px`; tag.hidden = false; } else tag.hidden = true;
    const key = [yaw.toFixed(5), pitch.toFixed(5), size, ...pins.map(o => o.s.toFixed(3))].join();
    if (key !== last) { last = key; R.render(S, C); }
  };
  requestAnimationFrame(loop);
};
