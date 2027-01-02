// The records that pop out of the speaker. The LP's sleeve grows into Music Wrapped, and shrinks back into it. Movement is CSS, so it can turn round halfway.
import { paint } from './paint.js';
import { LOOKS, DISCS } from './looks.js';
import { mount as play } from './story.js';
const HOME = '/music/', OPEN = '/music/wrapped/';
export const mount = (room, { calm = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) => {
  const lp = room.querySelector('.lp'), sleeve = lp.querySelector('.sleeve'), shelf = room.querySelector('.shelf'), name = document.title.split(' – ').pop();
  const art = paint(sleeve.querySelector('canvas'), { ...LOOKS[0], edge: .6 }, { calm });
  const press = () => { // the marbled records are painted once, by the same colours as the sleeve
    const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;width:320px;height:320px;visibility:hidden'; room.append(c);
    const p = paint(c, DISCS[0], { calm: true });
    const label = { ...LOOKS[0], edge: -1 }; // the big record wears the colours of its sleeve
    [lp.querySelector('.vinyl canvas'), ...room.querySelectorAll('.single canvas')].forEach((to, i) => { to.width = to.height = 320; p.to(i ? DISCS[(i - 1) % DISCS.length] : label); to.getContext('2d').drawImage(c, 70, 70, 170, 170, 0, 0, 320, 320); });
    p.stop(); c.remove();
  };
  press();
  let story = null;
  const begin = s => { story = s; play(s, { calm }); s.querySelector('.shut').onclick = leave; room.classList.add('playing'); shelf.inert = true; art.hold(true); document.title = 'Music Wrapped 2026 – ' + name; };
  const open = () => {
    if (story) return;
    const s = room.querySelector('template').content.firstElementChild.cloneNode(true), a = sleeve.getBoundingClientRect();
    s.classList.add('away'); room.append(s);
    const b = { w: s.offsetWidth, h: s.offsetHeight }, r = room.getBoundingClientRect();
    s.style.setProperty('--from', `translate(${Math.round(a.left + a.width / 2 - r.left - r.width / 2)}px, ${Math.round(a.top + a.height / 2 - r.top - r.height / 2)}px) scale(${(a.width / b.w).toFixed(3)})`);
    begin(s); s.offsetWidth; s.classList.remove('away'); s.tabIndex = -1; s.focus({ preventScroll: true });
  };
  const close = () => {
    if (!story) return;
    const s = story; story = null;
    s.classList.add('away'); s.inert = true; setTimeout(() => s.remove(), calm ? 0 : 320);
    room.classList.remove('playing'); shelf.inert = false; art.hold(false); document.title = 'Music – ' + name; lp.focus({ preventScroll: true });
  };
  const sync = () => location.pathname.startsWith(OPEN) ? open() : close();
  const leave = () => { if (history.state?.lp) history.back(); else { history.pushState(null, '', HOME); close(); } };
  lp.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    if (story) return;
    history.pushState({ lp: true }, '', OPEN); open(); window.goatcounter?.count?.({ path: OPEN });
  });
  room.addEventListener('click', e => { if (story && e.target === room) { e.stopPropagation(); leave(); } }); // beside the card
  if (!calm) room.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || story) return;
    const r = room.getBoundingClientRect();
    lp.style.setProperty('--ry', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); lp.style.setProperty('--rx', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2));
  });
  const first = room.querySelector(':scope > .story');
  if (first) begin(first);
  requestAnimationFrame(() => requestAnimationFrame(() => room.classList.add('up')));
  return { sync, leave, get playing() { return !!story; } };
};
