// Run with Node 22.18+ (native TypeScript stripping).
import { test } from 'node:test';
import assert from 'node:assert/strict';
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
