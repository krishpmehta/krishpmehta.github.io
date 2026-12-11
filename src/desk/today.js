// The newspaper always carries today's date.
const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^(\w+) /, '$1, ');
export const today = root => root.querySelectorAll('[data-today]').forEach(e => { e.textContent = date; });
