// Pure pagination. Neither the desktop renderer nor the Story owns the page order.
export type Bilingual = [en: string, th: string];
export type Print = {
  slug: string;
  title?: string;
  caption: Bilingual;
  images: [name: string, focusX?: number, focusY?: number][];
  hidden?: boolean;
};
export type Note = { title: Bilingual; image: string; caption: Bilingual };
const presets = {
  profile: ['Profile', 'ประวัติ'],
  experience: ['Experience', 'ประสบการณ์'],
  skills: ['Skills', 'ทักษะ'],
  contact: ['Contact', 'ติดต่อ'],
} satisfies Record<string, Bilingual>;
type Preset = keyof typeof presets;
export type Chapter = Preset
  | { kind: 'gallery'; id: string; cards: Print[]; perSpread?: 1 | 2 | 3 | 4; theme?: 'coral' | 'mint' }
  | { kind: 'journal'; id: string; label: Bilingual; pages: [Note, Note] };

export type PageKey = `${string}${'Left' | 'Right'}`;
type Spread = {
  id: string;
  label: Bilingual;
  kind: Preset | 'gallery' | 'journal';
  cards: Print[];
  theme?: 'coral' | 'mint';
  pages?: [Note, Note];
};

function numeral(n: number) {
  const digits = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  return n < 40 ? 'X'.repeat(Math.floor(n / 10)) + digits[n % 10] : String(n);
}

export function compileBook(chapters: Chapter[]) {
  const spreads: Spread[] = [];
  const ids = new Set(['cover', 'back']);
  const projects = new Set<string>();
  function append(s: Spread) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id) || ids.has(s.id) || (s.id in presets && s.kind !== s.id))
      throw new Error('Invalid or duplicate passport chapter: ' + s.id);
    ids.add(s.id);
    spreads.push(s);
  }
  const galleries = new Set<string>();
  let work = 0;
  for (const chapter of chapters) {
    if (typeof chapter === 'string') {
      append({ id: chapter, label: presets[chapter], kind: chapter, cards: [] });
    } else if (chapter.kind === 'journal') {
      if (chapter.pages.length !== 2) throw new Error('Journal needs two faces: ' + chapter.id);
      append({ ...chapter, cards: [] });
    } else {
      if (galleries.has(chapter.id)) throw new Error('Duplicate gallery id: ' + chapter.id);
      galleries.add(chapter.id);
      const queue = chapter.cards.filter(card => !card.hidden);
      for (const card of queue) {
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(card.slug) || projects.has(card.slug) || !card.images.length ||
            ['copy-email', 'link-github', 'link-linkedin', 'link-behance'].includes(card.slug))
          throw new Error('Invalid or duplicate passport print: ' + card.slug);
        projects.add(card.slug);
      }
      const capacity = chapter.perSpread ?? 4;
      if (![1, 2, 3, 4].includes(capacity)) throw new Error('Invalid gallery capacity');
      for (let i = 0; queue.length; i++) {
        // Avoid an orphan print by balancing the final two spreads.
        const count = capacity > 2 && queue.length === capacity + 1 ? capacity - 1 : capacity;
        const suffix = i < 26 ? String.fromCharCode(97 + i) : String(i + 1);
        const number = numeral(++work);
        append({ kind: 'gallery', id: chapter.id + '-' + suffix, cards: queue.splice(0, count),
          label: ['Work ' + number, 'ผลงาน ' + number], theme: chapter.theme ?? (work % 2 ? 'coral' : 'mint') });
      }
    }
  }
  if (!spreads.length) throw new Error('Passport needs at least one inner spread');
  const inner = spreads.map((s, i) => ({
    ...s, index: i + 1, left: `${s.id}Left` as const, right: `${s.id}Right` as const,
  }));
  const keys = inner.flatMap(s => [s.left, s.right]);
  const byKey = new Map(inner.flatMap(s => [[s.left, s] as const, [s.right, s] as const]));
  const sheets = inner.slice(1).map((s, i) => [inner[i].right, s.left] as const);
  const navigation = [
    { id: 'cover', labelEn: 'Cover', labelTh: 'หน้าปก' },
    ...inner.map(s => ({ id: s.id, labelEn: s.label[0], labelTh: s.label[1] })),
    { id: 'back', labelEn: 'Back', labelTh: 'ปกหลัง' },
  ].map((s, index) => ({ ...s, index }));
  return { inner, keys, byKey, sheets, navigation, firstWork: inner.find(s => s.kind === 'gallery')?.index };
}
