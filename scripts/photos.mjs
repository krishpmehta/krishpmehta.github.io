// Run by Publish.cmd before anything goes online: takes the place, date and camera out of every photo, and shrinks big ones.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const dir = 'src/content/photos/';
for (const f of readdirSync(dir).filter(f => !f.startsWith('.'))) {
  if (!/\.(jpe?g|png|webp)$/i.test(f)) { console.error(`${f}: please save it as JPG, PNG or WebP first.`); process.exitCode = 1; continue; }
  const was = readFileSync(dir + f), m = await sharp(was).metadata();
  if (!m.exif && !m.xmp && !m.iptc && Math.max(m.width, m.height) <= 2400) continue;
  const p = sharp(was).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).keepIccProfile();
  writeFileSync(dir + f, await (m.format === 'jpeg' ? p.jpeg({ quality: 88 }) : m.format === 'png' ? p.png() : p.webp({ quality: 88 })).toBuffer());
  console.log(`${f}: cleaned.`);
}
