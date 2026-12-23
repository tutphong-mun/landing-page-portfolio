import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { backgrounds, backgroundId, defaultBackground, isSolid } from '../src/data/archive-backgrounds.ts';

test('A5 gives the URL priority and defaults to black for missing or invalid values', () => {
  assert.equal(defaultBackground, 'black');
  assert.equal(backgroundId(null, null), 'black');
  assert.equal(backgroundId(null, 'cutting'), 'cutting');
  assert.equal(backgroundId(null, 'auto'), 'auto');
  assert.equal(backgroundId('blueprint', 'cutting'), 'blueprint');
  assert.equal(backgroundId('auto', 'walnut'), 'auto');
  assert.equal(backgroundId('../other', 'walnut'), 'black');
  assert.equal(backgroundId(null, 'invalid'), 'black');
});

test('A5 exposes six full desk maps and two exact solids', async () => {
  const folder = new URL('../public/media/passport/desks/', import.meta.url);
  assert.equal(new Set(backgrounds.map((item) => item.id)).size, 8);
  assert.deepEqual(
    backgrounds.filter((item) => isSolid(item.id)).map((item) => item.color),
    ['#FFFFFF', '#000000'],
  );
  const desks = backgrounds.filter((item) => !isSolid(item.id));
  assert.equal(desks.map((item) => item.code).join(''), 'ABCDEF');
  for (const { id } of desks) {
    const { width, height } = await sharp(await readFile(new URL(id + '.webp', folder))).metadata();
    assert.deepEqual([width, height], [2400, 1600]);
  }
  const samples = await sharp(await readFile(new URL('samples.webp', folder))).metadata();
  assert.equal(samples.height, desks.length * 120);
});
