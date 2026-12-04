import sharp from 'sharp';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { coffeePrograms } from '../shared/coffee-programs.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const brand = coffeePrograms.kune;
const sourceDir = path.join(root, 'artwork-source/kune');
const assets = path.join(root, 'public/kune/assets');
const out = path.join(root, `public/kune/wallet/v1/art/${brand.walletArtVersion}`);
await mkdir(assets, { recursive: true });
await mkdir(out, { recursive: true });
// Preserve the official source files. Render only application-native layout,
// logo formats and progress marks; no invented Kune logo or illustration.
const officialLogo = await readFile(path.join(sourceDir, 'brand/logo-transparent.png'));
// Reuse the official transparent silhouette in charcoal on Kune's sage green.
const { width, height } = await sharp(officialLogo).metadata();
const darkLogo = await sharp({ create: { width, height, channels: 4, background: brand.ink } })
  .composite([{ input: officialLogo, blend: 'dest-in' }]).png().toBuffer();
const logo = await sharp(darkLogo)
  .trim().resize(245, 300, { fit: 'inside' }).png().toBuffer();
const logoURI = `data:image/png;base64,${logo.toString('base64')}`;
const wordmark = await sharp(darkLogo)
  .extract({ left: 250, top: 625, width: 590, height: 190 }).png().toBuffer();
await sharp(wordmark).resize(1280, 400, { fit: 'contain', background: '#00000000' })
  .png().toFile(path.join(out, 'wide-logo.png'));
await sharp(darkLogo)
  .resize(660, 660).flatten({ background: brand.background }).png().toFile(path.join(out, 'logo.png'));
await copyFile(path.join(out, 'logo.png'), path.join(assets, 'notification-icon.png'));
await sharp(wordmark)
  .resize(1280, 400, { fit: 'contain', background: '#00000000' })
  .png().toFile(path.join(assets, 'kune-logo.png'));
await copyFile(path.join(out, 'wide-logo.png'), path.join(assets, 'wide-logo.png'));

const cup = `<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M-25-14h44v20a22 22 0 0 1-44 0zM20-9h8a11 11 0 0 1 0 22h-9M-31 38h61M-10-28v-11M4-28v-11"/></g>`;
for (let count = 0; count <= brand.threshold; count++) {
  let marks = '';
  for (let i = 0; i < 8; i++) {
    const reward = i === 7, filled = i < count || (reward && count === 7);
    const x = 186 + (i % 4) * 220, y = 520 + Math.floor(i / 4) * 174;
    marks += `<g transform="translate(${x} ${y})"><circle r="65" fill="${filled ? (reward ? brand.accent : brand.ink) : 'none'}" stroke="${reward ? brand.accent : '#526D54'}" stroke-width="2" ${filled || reward ? '' : 'stroke-dasharray="3 7"'}/><g color="${filled ? brand.background : (reward ? brand.accent : '#405D43')}" transform="translate(0 -8)">${cup}</g>${reward ? `<text y="51" text-anchor="middle" font-size="13" font-weight="700" letter-spacing="1.5" fill="${filled ? brand.background : brand.accent}">GRATUITĂ</text>` : ''}</g>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1032" height="812" viewBox="0 0 1032 812"><rect width="1032" height="812" fill="${brand.background}"/><g font-family="Arial, sans-serif"><text x="64" y="66" fill="${brand.accent}" font-size="18" letter-spacing="3">COFFEE CLUB</text><text x="968" y="66" text-anchor="end" fill="${brand.ink}" font-size="16" letter-spacing="2">IULIUS MALL · CLUJ</text><image x="72" y="102" width="245" height="300" xlink:href="${logoURI}"/><text x="384" y="197" fill="${brand.ink}" font-size="47" font-weight="700">Un ritual bun.</text><text x="384" y="255" fill="${brand.ink}" font-size="47" font-weight="700">O cafea cadou.</text><text x="386" y="313" fill="#344B36" font-size="22">7 cafele cumpărate.</text><text x="386" y="348" fill="${brand.accent}" font-size="22">A 8-a, din partea noastră.</text><path d="M64 426h904" stroke="#78967A" stroke-width="1"/>${marks}</g></svg>`;
  if (count === 0) await writeFile(path.join(sourceDir, brand.artwork), svg);
  const raster = await sharp(Buffer.from(svg)).png().toBuffer();
  await writeFile(path.join(out, `stamps-7-${count}.png`), raster);
  await writeFile(path.join(assets, `stamps-7-${count}.png`), raster);
  await sharp(raster).extend({ top: 64, bottom: 0, left: 0, right: 0, background: brand.background })
    .png().toFile(path.join(out, `${brand.walletHeroFilePrefix}-7-${count}.png`));
}
console.log('Created Kune logos and eight card progress states.');
