// The Dispatch by its own address: a deck comes alive, and the front page turns to it instead of loading a new page.
import { mount, turnTo } from './wrapped.js';
const sheet = document.querySelector('.broadsheet'), docs = new Map();
const get = path => {
  if (!docs.has(path)) docs.set(path, fetch(path).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => new DOMParser().parseFromString(t, 'text/html')).catch(e => { docs.delete(path); throw e; }));
  return docs.get(path);
};
const ahead = () => sheet.querySelectorAll('.entries a').forEach(a => get(a.pathname).catch(() => {})); // so the turn starts at once
if (sheet) {
  let at = location.pathname, wish = 0;
  mount(sheet.querySelector('.wrapped'));
  (window.requestIdleCallback ?? setTimeout)(ahead);
  const go = async (path, push) => {
    const mine = ++wish;
    try {
      const doc = await get(path), next = doc.querySelector('.broadsheet')?.firstElementChild;
      if (mine !== wish) return;
      if (!next) throw 0;
      if (push) history.pushState(null, '', path);
      at = path; document.title = doc.title;
      turnTo(sheet, document.importNode(next, true)); ahead();
      window.goatcounter?.count?.({ path });
    } catch { if (mine === wish) location.href = path; }
  };
  sheet.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || !a.pathname.startsWith('/dispatch/') || a.pathname === at) return;
    e.preventDefault(); go(a.pathname, true);
  });
  addEventListener('popstate', () => { if (location.pathname !== at) go(location.pathname, false); });
}
