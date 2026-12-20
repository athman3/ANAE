import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const master = await readFile(join(root, 'public/images/logos/logo_color.svg'), 'utf8');
const preview = await readFile(join(root, 'src/app/og/route.tsx'), 'utf8');

function paths(source) {
  return Array.from(source.matchAll(/<path\s+d="([^"]+)"/g), match => match[1]);
}

const viewBox = master.match(/viewBox="[^"]+"/)?.[0];
assert.ok(viewBox && preview.includes(viewBox), 'The /og logo must use the master viewBox');
const geometry = paths(master);
assert.equal(geometry.length, 9);
assert.deepEqual(paths(preview), geometry, 'Sync the inline /og logo with logo_color.svg');

const white = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" ${viewBox}>
  <g fill="#fff">
${geometry.map(d => `    <path d="${d}"/>`).join('\n')}
  </g>
</svg>
`;

function render(width, height, logoHeight = height, background = 'transparent') {
  const artwork = master.slice(master.indexOf('<svg ')).replace(
    '<svg ',
    `<svg width="${width}" height="${logoHeight}" y="${(height - logoHeight) / 2}" `,
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${background}"/>
    ${artwork}
  </svg>`;
  return sharp(Buffer.from(svg), { density: 288 }).resize(width, height).png().toBuffer();
}

async function favicon(sizes) {
  const images = await Promise.all(sizes.map(size => render(size, size)));
  const directory = Buffer.alloc(6 + 16 * sizes.length);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(sizes.length, 4);
  let offset = directory.length;
  for (const [index, image] of images.entries()) {
    const entry = 6 + 16 * index;
    directory[entry] = directory[entry + 1] = sizes[index];
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(image.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  }
  return Buffer.concat([directory, ...images]);
}

const assets = [
  ['public/images/logos/logo.svg', white],
  ['public/images/logos/logo_color.png', await render(104, 142)],
  ['public/apple-touch-icon.png', await render(180, 180, 144, 'white')],
  ['public/icon-192.png', await render(192, 192, 154, 'white')],
  ['public/icon-512.png', await render(512, 512, 410, 'white')],
  ['public/images/og/og-logo.png', await render(1200, 630, 441, 'white')],
  ['src/app/favicon.ico', await favicon([16, 32, 48])],
];

for (const [file, contents] of assets) {
  await writeFile(join(root, file), contents);
  console.log(file);
}
