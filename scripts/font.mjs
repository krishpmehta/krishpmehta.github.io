// Fetches the monitor's font from Fontshare. Its licence allows it on this site, but not as a copy in a public repo.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
const out = 'public/fonts/gambarino.woff2';
if (!existsSync(out)) {
  const css = await (await fetch('https://api.fontshare.com/v2/css?f[]=gambarino@400')).text();
  const url = css.match(/\/\/[^']+\.woff2/)?.[0];
  const font = url && Buffer.from(await (await fetch('https:' + url)).arrayBuffer());
  if (font?.subarray(0, 4).toString() !== 'wOF2') throw new Error('Fontshare did not send the Gambarino font.');
  mkdirSync('public/fonts', { recursive: true });
  writeFileSync(out, font);
}
