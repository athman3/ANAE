import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const blog = fileURLToPath(new URL('../public/images/blog/', import.meta.url));

for (const entry of await readdir(blog, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const folder = join(blog, entry.name);
  if (!(await readdir(folder)).includes('cover.webp')) continue;

  // Keep the bottom-right watermark inside the landscape crop.
  await sharp(join(folder, 'cover.webp'))
    .resize(1200, 630, { position: entry.name === 'bizum-guide' ? 'centre' : 'bottom' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(folder, 'share.jpg'));
  console.log(`${entry.name}/share.jpg`);
}
