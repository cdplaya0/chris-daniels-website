import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const widths = [320, 480, 640, 960, 1280, 1600, 2048];

export function responsiveImage(image) {
  if (!image.url.startsWith('https://cdn.sanity.io/images/') || !/\.(?:jpe?g|png|webp)(?:\?|$)/i.test(image.url) || !Number.isInteger(image.width) || image.width <= 0) {
    return { src: image.url };
  }

  const maxWidth = Math.min(image.width, widths.at(-1));
  const candidates = widths.filter((width) => width < maxWidth);
  candidates.push(maxWidth);
  const url = (width) => {
    const result = new URL(image.url);
    result.searchParams.set('w', width);
    result.searchParams.set('auto', 'format');
    return result.toString();
  };
  return {
    src: url(candidates.at(-1)),
    srcset: candidates.map((width) => `${url(width)} ${width}w`).join(', '),
  };
}

export async function ribbonImage(image) {
  if (!image?.url || !image.url.startsWith('https://cdn.sanity.io/images/')) return image?.url || '';

  const source = new URL(image.url);
  source.searchParams.set('w', String(Math.min(image.width || 1280, 1280)));
  source.searchParams.set('fm', 'webp');
  source.searchParams.set('q', '82');
  const key = createHash('sha1').update(source.toString()).digest('hex');
  const relativePath = `_ribbon/${key}.webp`;
  const outputPath = path.join(process.cwd(), 'public', relativePath);

  try {
    await stat(outputPath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`Ribbon image request failed with HTTP ${response.status}: ${source}`);
    }
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, Buffer.from(await response.arrayBuffer()));
  }

  const buildOutputPath = path.join(process.cwd(), 'dist', relativePath);
  const bytes = await readFile(outputPath);
  await mkdir(path.dirname(buildOutputPath), { recursive: true });
  await writeFile(buildOutputPath, bytes);

  return `/${relativePath}`;
}
