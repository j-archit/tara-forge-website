import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
test('all published gallery photos have usable responsive assets without upscaling or losing transparency', async () => {
  const gallery=JSON.parse(await readFile('content/gallery.json','utf8'));
  const previews=JSON.parse(await readFile('src/data/gallery-performance-images.json','utf8'));
  const sources=[...new Set(gallery.items.filter(item=>item.published).flatMap(item=>(item.presentation?.photos || (item.image?[item.image]:[])).map(photo=>photo.src)))];
  assert.deepEqual(previews.map(item=>item.source),sources);
  for(const preview of previews) {
    const original=await sharp('public'+preview.source).metadata();
    assert.equal(original.width,preview.originalWidth);
    for(const width of preview.widths) {
      const asset=await sharp(`public/images/performance/${preview.name}-${width}.webp`).metadata();
      assert.equal(asset.width,width);
      assert.ok(asset.width<original.width);
      assert.equal(asset.format,'webp');
      assert.ok(Math.abs(asset.height/asset.width-original.height/original.width)<0.01);
      if(original.hasAlpha) assert.equal(asset.hasAlpha,true);
    }
  }
});

test('B2B responsive variants retain source proportions and transparency', async () => {
  for (const [source, name, widths] of [
    ['bcc-bag-tag-cutout.webp', 'bcc-bag-tag', [256,320,384]],
    ['bcc-bag-tag-photo.webp', 'bcc-bag-tag-photo', [320,480]],
  ]) {
    const original = await sharp(`public/images/b2b/${source}`).metadata();
    for (const width of widths) {
      const variant = await sharp(`public/images/performance/${name}-${width}.webp`).metadata();
      assert.equal(variant.width, width);
      assert.ok(width < original.width);
      assert.ok(Math.abs(variant.height / width - original.height / original.width) < 0.01);
      if (original.hasAlpha) assert.equal(variant.hasAlpha, true);
    }
  }
});
