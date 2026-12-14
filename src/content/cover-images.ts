import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { imageSizeFromFile } from 'image-size/fromFile';
import type { CaseEntry } from './case-types';

function publicImageFile(src: string) {
  const root = resolve('public');
  const file = resolve(root, `.${src}`);
  if (!src.startsWith('/assets/') || !file.startsWith(`${root}${sep}`)) {
    throw new Error(`Select an image from the portfolio's media library: ${src}`);
  }
  return file;
}

export async function caseCover(cover: CaseEntry['cover']) {
  const { variantsFor, previewSmall, zoomSrc, ...image } = cover;
  const variantsMatch = !variantsFor || variantsFor === image.src;
  const { width, height } = await imageSizeFromFile(publicImageFile(image.src));
  return {
    ...image, width, height,
    previewSmall: variantsMatch ? previewSmall : undefined,
    zoomSrc: variantsMatch ? zoomSrc : undefined,
  };
}

export async function cardImageSources(src: string) {
  const variants = [480, 1000]
    .map(width => src.replace(/(\.[^./]+)$/, `-${width}$1`))
    .filter(candidate => candidate !== src && existsSync(publicImageFile(candidate)));
  if (!variants.length) return [];
  return Promise.all([...variants, src].map(async path => {
    const { width } = await imageSizeFromFile(publicImageFile(path));
    return { path, width };
  }));
}
