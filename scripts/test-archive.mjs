import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultFormat, formats } from '../src/data/book-format.ts';
import { edition, archiveNavigation, archiveWorks, tabSide, tabSpread } from '../src/data/book-design.ts';

test('preserve original bindings and reject incompatible designs', () => {
  for (const id of ['passport', 'archive', 'binder', 'grimoire', 'spellbook', 'notes']) {
    assert.equal(edition(id, 'archival').design, 'classic');
    assert.equal(edition(id).cover, null);
  }
  assert.equal(edition('__proto__').format, defaultFormat);
  assert.equal(edition(null).format, 'a5');
  assert.equal(edition(null).cover.color, 'gunmetal');
  assert.equal(edition('a5', 'classic').design, 'archival');
  assert.equal(edition('a5').cover.color, 'gunmetal');
  assert.ok(Math.abs(formats.a5.width / formats.a5.height - 148 / 210) < 1e-12);
});
test('22 faces, seven unique tabs moving in both directions', () => {
  assert.equal(2 * (archiveNavigation.length - 1), 22);
  assert.equal(new Set(archiveNavigation.map((n) => n.id)).size, 12);
  archiveWorks.forEach(([slug], i) => assert.equal(archiveNavigation[tabSpread(i + 1)].id, slug));
  for (const [spread, count] of [
    [0, 0],
    [5, 3],
    [3, 1],
    [9, 7],
    [11, 7],
    [0, 0],
  ]) {
    assert.equal(archiveWorks.filter((_, i) => tabSide(i + 1, spread) === 'left').length, count);
  }
});
