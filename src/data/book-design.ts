import { formatId, type FormatId } from './book-format.ts';

export const designs = {
  classic: { name: 'Designer Passport', binding: 'stitched', cover: null },
  archival: {
    name: 'Archival Binder',
    binding: 'rings',
    cover: { material: 'industrial', color: 'gunmetal' },
  },
} as const;
export type DesignId = keyof typeof designs;
const pairs = {
  passport: ['classic'],
  grimoire: ['classic'],
  spellbook: ['classic'],
  archive: ['classic'],
  binder: ['classic'],
  notes: ['classic'],
  a5: ['archival'],
} as const satisfies Record<FormatId, readonly DesignId[]>;

export function edition(value: string | null, requested: string | null = null) {
  const format = formatId(value);
  const options: readonly DesignId[] = pairs[format];
  const design = options.find((id) => id === requested) ?? options[0];
  return { format, design, options, ...designs[design] };
}

export const archiveWorks = [
  ['k2o', 'K2O Songkran Music Festival'],
  ['startup-standup', 'Startup Standup Comedy'],
  ['thumbnails-posters', 'Netflix Thailand'],
  ['visual-content', 'Article Visuals'],
  ['infographic', 'Infographic'],
  ['16-personalities', '16 Personalities'],
  ['sybil-husky', 'Sybil Husky'],
] as const;

export const archiveNavigation = [
  ['cover', 'Cover', 'ปกหน้า'],
  ['profile', 'Profile', 'ประวัติ'],
  ['index', 'Index', 'สารบัญ'],
  ...archiveWorks.map(([slug, name]) => [slug, name, name]),
  ['experience', 'Experience & Contact', 'ประสบการณ์และติดต่อ'],
  ['back', 'Back cover', 'ปกหลัง'],
].map(([id, labelEn, labelTh], index) => ({ id, labelEn, labelTh, index }));

export function tabSpread(tab: number) {
  return tab + 2;
}
export function tabSide(tab: number, spread: number) {
  return spread >= tabSpread(tab) ? 'left' : 'right';
}

export const archivePhotos = [
  ['01-k2o-kv', '01-k2o-poster-riize', '01-k2o-poster-fiftyfifty'],
  ['02-standup-kv', '02-standup-banner-wide', '02-standup-wall-posters'],
  ['03-thumbs-netflix-snow', '03-thumbs-netflix-yaya', '03-thumbs-netflix-backstage'],
  ['04-content-luck', '04-content-tree-of-alpha', '04-content-chatgpt'],
  ['05-info-ev-sales', '05-info-skills', '05-info-bitcoin-timeline'],
  ['06-16p-mockup-cover', '06-16p-mockup-blue', '06-16p-mockup-yellow'],
  ['07-sybil-bg-day', '07-sybil-card-supreme', '07-sybil-card-mage'],
];
