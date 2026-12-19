// Run with Node 22.18+ alongside test-passport-book.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultFormat, formatId, formats, zoomRange } from '../src/data/book-format.ts';
import { ART_W, ART_H, measureBook, fitBook } from '../src/lib/passport3d/book-size.ts';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b);

test('format links accept only listed editions', () => {
  for (const id of Object.keys(formats)) assert.equal(formatId(id), id);
  for (const bad of [null, '', '__proto__', 'constructor', 'unknown']) {
    assert.equal(formatId(bad), defaultFormat);
  }
});

test('both covers and all paper fit the selected binding', () => {
  for (const f of Object.values(formats)) {
    for (const sheets of [0, 1, 5, 20]) {
      const size = measureBook(f, sheets);
      assert.ok(size.step > 0);
      assert.ok(size.base > size.board);
      assert.ok(size.base + size.step * sheets < size.stackTop);
      near(size.stackTop + size.board, f.spineThickness);
      assert.ok(size.coverH > f.height && size.coverW > f.width);
    }
  }
  const legacy = measureBook(formats.passport, 5);
  near(legacy.stackTop, 0.185);
  near(legacy.step, 0.014);
  for (const override of [{ width: 0 }, { height: Infinity }, { cornerRadius: -1 },
    { openedScale: 0 }, { coverThickness: 0.2 }, { spineThickness: 0.1 }]) {
    assert.throws(() => measureBook({ ...formats.passport, ...override }, 5), RangeError);
  }
});

test('ink stays proportional, within the pixel budget and aligned to the raycast', () => {
  for (const f of Object.values(formats)) {
    const size = measureBook(f, 5);
    for (const [layout, aspect] of [[size.page, f.width / f.height], [size.cover, size.coverW / size.coverH]]) {
      const { w, h, scale, x, y } = layout;
      assert.ok(Math.abs(w * h / (ART_W * ART_H) - 1) < 0.002);
      assert.ok(Math.abs((w / h) / aspect - 1) < 0.002);
      near(ART_W * scale + 2 * x, w);
      near(ART_H * scale + 2 * y, h);
      for (const [a, b] of [[0, 0], [523, 618], [ART_W, ART_H], [65 - x / scale, 420]]) {
        const hit = layout.toArt((a * scale + x) / w, 1 - (b * scale + y) / h);
        near(hit.px, a);
        near(hit.py, b);
      }
    }
  }
});

test('maximum zoom fits each reading pose on wide and portrait desktops', () => {
  const maxZoom = zoomRange.max / 100;
  for (const [w, h] of [[1440,900], [1280,720], [1024,640], [820,1060]]) {
    const viewH = Math.max(19.2 * Math.tan(17 * Math.PI / 180), 8.3 * h / w);
    const viewW = viewH * w / h;
    for (const f of Object.values(formats)) {
      const size = measureBook(f, 5);
      const k = fitBook(size, viewW, viewH, h, maxZoom) * maxZoom;
      assert.ok(k > 0 && k <= maxZoom);
      assert.ok(k * f.openedScale * size.coverW * 2 < viewW);
      assert.ok(k * f.closedScale * size.coverW < viewW);
      assert.ok(k * Math.max(f.closedScale, f.openedScale) * size.coverH < viewH * (1 - 132 / h));
    }
  }
});
