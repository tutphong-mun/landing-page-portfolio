// Run with Node 22.18+ (native TypeScript stripping).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileBook } from '../src/lib/passport3d/book-model.ts';

function gallery(count, perSpread = 4) {
  return { kind: 'gallery', id: 'work', perSpread, cards: Array.from({ length: count }, (_, n) => ({
    slug: 'project-' + n, images: [['print']], caption: ['Test', 'ทดสอบ'],
  })) };
}

test('original addresses survive and both boards receive a print', () => {
  const book = compileBook(['profile', gallery(7), 'experience', 'skills', 'contact']);
  assert.deepEqual(book.navigation.map(s => s.id),
    ['cover', 'profile', 'work-a', 'work-b', 'experience', 'skills', 'contact', 'back']);
  assert.equal(book.firstWork, 2);
  assert.equal(book.keys.length, 12);
  assert.equal(book.sheets.length, 5);
  assert.deepEqual(book.sheets[0], ['profileRight', 'work-aLeft']);
  assert.deepEqual(book.sheets.at(-1), ['skillsRight', 'contactLeft']);
});

test('pagination preserves order, unique faces and the two endpapers', () => {
  for (const limit of [1, 2, 3, 4]) {
    for (let n = 0; n <= 60; n++) {
      const work = gallery(n, limit);
      const book = compileBook(['contact', 'skills', work]);
      assert.equal(book.firstWork, n ? 3 : undefined);
      assert.deepEqual(book.inner.flatMap(s => s.cards), work.cards);
      assert.equal(book.inner.length, 2 + Math.ceil(n / limit));
      assert.equal(book.keys.length, book.byKey.size);
      assert.deepEqual(book.sheets.flat(), book.keys.slice(1, -1));
      for (const spread of book.inner) {
        assert.equal(book.byKey.get(spread.right), spread);
        assert.equal(book.navigation[spread.index].id, spread.id);
        assert.ok(spread.cards.length <= limit);
      }
    }
  }
});

test('hiding a card repaginates without mutating the source', () => {
  const chapter = gallery(5);
  assert.deepEqual(compileBook([chapter]).inner.map(s => s.cards.length), [3, 2]);
  chapter.cards[0].hidden = true;
  const book = compileBook([chapter]);
  assert.equal(book.sheets.length, 0);
  assert.equal(book.inner[0].cards[0].slug, 'project-1');
  assert.equal(chapter.cards.length, 5);
});

test('reject broken books before binding any GPU materials', () => {
  assert.throws(() => compileBook([]), /at least one/);
  assert.throws(() => compileBook(['skills', 'skills']), /duplicate/);
  assert.throws(() => compileBook([gallery(1), { ...gallery(1), id: 'more' }]), /duplicate/);
  assert.throws(() => compileBook([gallery(1, 0)]), /capacity/);
  assert.throws(() => compileBook([{ kind: 'journal', pages: [], id: 'notes' }]), /two faces/);
});
