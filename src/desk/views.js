// Lays a page over the desk and keeps the address right, so every view can be shared and the back button puts it down.
const KIND = {
  paper: { at: '/dispatch/', from: 'translate(-14vw,16vh) rotate(-5deg) scale(.42)' },
  cv: { at: '/resume/', title: 'Résumé', link: ['Open the PDF', '/resume/Krish-Mehta-Resume.pdf'], from: 'translate(10vw,18vh) rotate(4deg) scale(.4)' },
  projects: { at: '/projects/', title: 'Projects', link: ['Open in a new tab', 'https://krishpmehta.github.io/projects/'], from: 'translate(18vw,2vh) scale(.25)' },
  photos: { at: '/photos/', title: 'Photos', from: 'translate(0,-8vh) scale(.3)' },
  music: { at: '/music/', title: 'Music', from: 'translate(0,9vh) scale(.12)' }, // out of the speaker
  map: { at: '/map/', title: 'Where I’ve been', from: 'translate(26vw,-4vh) scale(.25)' },
};
const kindOf = path => Object.keys(KIND).find(k => path.startsWith(KIND[k].at)) ?? null;
const pages = new Map();
const get = url => {
  if (!pages.has(url)) pages.set(url, fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => new DOMParser().parseFromString(t, 'text/html')));
  return pages.get(url);
};
/* onChange(kind | null): the camera leans in, or sits back */
export const makeViews = ({ calm, onChange }) => {
  const d = document.querySelector('#view'), box = d.querySelector('.in'), [title, link, shut] = d.querySelector('header').children, home = document.title;
  let now = null, turn = 0, run = null, path = null, room = null; // room: the records, once they are up
  /* the sheet always moves on from where it is right now, so it can turn round halfway */
  const move = (from, to, duration, done) => {
    const c = getComputedStyle(d), at = from ?? { transform: c.transform, opacity: c.opacity };
    const next = d.animate([at, to], { duration, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    run?.cancel(); run = next;
    next.onfinish = () => { done?.(); next.cancel(); if (run === next) run = null; };
  };
  const show = async (url, push) => {
    const k = kindOf(url), v = KIND[k], mine = ++turn, fresh = now !== k;
    if (push) history.pushState(null, '', url);
    if (fresh) { now = k; onChange(k); }
    try {
      const doc = k === 'projects' ? null : await get(url); // the sheet rises while the camera leans in
      const deck = doc?.querySelector('.broadsheet') && await import('./wrapped.js'); // the front page and the Wrapped decks
      if (mine !== turn) return;
      d.dataset.k = k; d.setAttribute('aria-label', v.title ?? 'The Dispatch'); box.className = 'in'; title.textContent = v.title ?? ''; link.textContent = v.link?.[0] ?? ''; if (v.link) link.href = v.link[1]; else link.removeAttribute('href');
      path = url;
      const sheet = deck && !fresh && d.open && box.querySelector('.broadsheet');
      if (sheet) { deck.turnTo(sheet, document.importNode(doc.querySelector('.broadsheet').firstElementChild, true)); document.title = doc.title; }
      else if (doc) { box.replaceChildren(document.importNode(doc.querySelector('main'), true)); document.title = doc.title; deck?.mount(box.querySelector('.wrapped')); if (k === 'map') import('../map/globe.js').then(m => m.mount(box.querySelector('.places'), { calm })); if (k === 'music') import('../music/room.js').then(m => { const r = box.querySelector('.room'); if (r) room = m.mount(r, { calm }); }); }
      else { box.innerHTML = `<iframe title="Krish's projects" src="${v.link[1]}"></iframe>`; const f = box.firstChild; f.onload = () => { try { const s = f.contentDocument.createElement('style'); s.textContent = 'html{scrollbar-width:thin;scrollbar-color:#4a4a4e #0000}'; f.contentDocument.head.append(s); } catch {} }; document.title = 'Projects – ' + home; }
      const up = d.open; d.classList.remove('off'); if (!up) d.showModal();
      if (!calm && (!up || run)) move(up ? null : { transform: v.from, opacity: 0 }, { transform: 'none', opacity: 1 }, 450);
      window.goatcounter?.count?.({ path: url }); // a page laid over the desk counts as a visit to it
      box.querySelectorAll('.entries a').forEach(a => get(a.pathname).catch(() => pages.delete(a.pathname))); // so the turn starts at once
      box.scrollTop = 0; box.tabIndex = -1; box.focus({ preventScroll: true });
    } catch { location.href = url; }
  };
  const hide = push => {
    if (!now) return;
    const v = KIND[now]; now = null; room = null; turn++; document.title = home; onChange(null);
    if (push) history.pushState(null, '', '/');
    if (!d.open) return;
    const end = () => { d.close(); box.replaceChildren(); };
    if (calm) end(); else { d.classList.add('off'); move(null, { transform: v.from, opacity: 0 }, 220, end); }
  };
  shut.onclick = () => hide(true);
  d.oncancel = e => { e.preventDefault(); if (room?.playing) room.leave(); else hide(true); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && now && !d.open) hide(true); }); // while the camera is still leaning in
  d.onclick = e => {
    if (e.target === d || e.target.matches('[data-void]')) return hide(true);
    const a = e.target.closest('a[href]');
    if (a && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.origin === location.origin && kindOf(a.pathname) === 'paper') { e.preventDefault(); show(a.pathname, true); }
    const m = e.target.closest('.sheet img');
    if (m && matchMedia('(max-width:760px)').matches) { // a tap on the résumé zooms in and out
      const p = m.getBoundingClientRect(), u = (e.clientX - p.left) / p.width, w = (e.clientY - p.top) / p.height;
      box.classList.toggle('big');
      const b = m.getBoundingClientRect(), o = box.getBoundingClientRect();
      box.scrollBy(b.left + u * b.width - o.left - o.width / 2, b.top + w * b.height - o.top - o.height / 2);
    }
  };
  addEventListener('popstate', () => { const k = kindOf(location.pathname); if (k === 'music' && k === now && room) return room.sync(); if (k && k === now && location.pathname === path) return; if (k) show(location.pathname, false); else hide(false); });
  return { is: k => k in KIND, open: k => show(KIND[k].at, true), close: () => hide(true), get shown() { return d.open; }, get moving() { return !!run; }, warm: () => { ['paper', 'cv', 'photos', 'map', 'music'].forEach(k => get(KIND[k].at).catch(() => pages.delete(KIND[k].at))); import('../music/room.js'); import('../map/globe.js').then(m => (window.requestIdleCallback ?? setTimeout)(() => m.prime())).catch(() => {}); } };
};
