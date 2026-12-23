// Run with Node 22.18+ (native TypeScript stripping).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edition } from '../src/data/book-design.ts';
import { formats } from '../src/data/book-format.ts';
import { measureBook, ART_W, ART_H } from '../src/lib/passport3d/book-size.ts';
import { coverSamples, finishes, readPreferences, resolveCover } from '../src/data/cover-samples.ts';

test('the 18 cover options and the original proof links resolve within their own skin', () => {
  assert.deepEqual(coverSamples.map(s => s.colors.length), [6, 3, 3, 3, 3]);
  assert.deepEqual(Object.keys(finishes).sort(), coverSamples.map(s => s.id).sort());
  for (const skin of coverSamples) {
    assert.equal(resolveCover(skin.id, skin.proof).color.id, skin.proof);
    for (const color of skin.colors) {
      assert.equal(resolveCover(skin.id, color.id).color, color);
      assert.ok(color.labelEn && color.labelTh && color.ink && color.swatch);
    }
  }
  assert.notEqual(resolveCover('passport', 'cobalt').color, resolveCover('linen', 'cobalt').color);
});

test('only the first desktop visit inherits the previous leather colour', () => {
  const first = readPreferences(null, null);
  assert.equal(first.active, 'passport');
  assert.equal(first.colors.passport, 'navy');
  const prefs = readPreferences(null, 'forest');
  assert.equal(prefs.colors.passport, 'forest');
  prefs.active = 'linen';
  prefs.colors.linen = 'vermilion';
  prefs.colors.industrial = 'bronze';
  assert.deepEqual(readPreferences(JSON.stringify(prefs), 'burgundy'), prefs);
});

test('discard bad input per skin and keep other valid choices', () => {
  const defaults = readPreferences(null, null);
  for (const raw of ['{', 'null', '[]', '123', '{"active":"__proto__","colors":null}']) {
    assert.deepEqual(readPreferences(raw, 'forest'), defaults);
  }
  const prefs = readPreferences('{"active":"linen","colors":{"linen":"navy","grimoire":"moss"}}', null);
  assert.equal(prefs.active, 'linen');
  assert.equal(prefs.colors.linen, 'natural');
  assert.equal(prefs.colors.grimoire, 'moss');
});

test('all 109 supported edition and colour pairs have valid print areas, finishes and paints', () => {
  const pairs = new Set();
  for (const [formatId, format] of Object.entries(formats)) {
    const { cover } = measureBook(format, 5);
    for (const skin of coverSamples) {
      const finish = finishes[skin.id];
      for (const color of skin.colors) {
        const fixed = edition(formatId).cover;
        if (fixed && (fixed.material !== skin.id || fixed.color !== color.id)) continue;
        const key = [formatId, skin.id, color.id].join('/');
        assert.ok(!pairs.has(key), key);
        pairs.add(key);
        const { material, color: paint } = resolveCover(skin.id, color.id);
        assert.equal(material, skin.id, key);
        assert.equal(paint, color, key);
        assert.ok(cover.scale > 0 && cover.scale * ART_W <= cover.w + 1e-6 &&
          cover.scale * ART_H <= cover.h + 1e-6, key);
        assert.equal(paint.base.length, 3, key);
        for (const hex of [paint.ink, paint.swatch, paint.rim, paint.spine, ...paint.base, ...(paint.foilStops ?? [])]) {
          assert.match(hex, /^#[a-f0-9]{6}$/i, key);
        }
        assert.notEqual(paint.ink, paint.swatch, key);
        for (const surface of [finish.front, finish.back, finish.rim]) {
          assert.ok(surface.metalness >= 0 && surface.metalness <= 1, key);
          assert.ok(surface.roughness >= 0 && surface.roughness <= 1, key);
        }
      }
    }
  }
  assert.equal(pairs.size, 109);
  assert.ok(pairs.has('a5/industrial/gunmetal'));
});
