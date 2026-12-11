// Stops the build when a link inside the site goes nowhere.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
const isFile = p => existsSync(p) && statSync(p).isFile();
const bad = [];
for (const file of walk('dist')) {
  for (const [, url] of readFileSync(file, 'utf8').matchAll(/\s(?:href|src|data-src)="(\/[^"#?]*)/g)) {
    if (url.startsWith('//') || url.startsWith('/projects/')) continue; // the projects site is another repo
    const p = join('dist', decodeURIComponent(url));
    if (!isFile(p) && !isFile(join(p, 'index.html'))) bad.push(`${file}: ${url}`);
  }
}
if (bad.length) { console.error('Broken links:\n' + bad.join('\n')); process.exit(1); }
console.log('Links are fine.');
