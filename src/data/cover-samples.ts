// Shared leather colours for the HTML Story and the Desktop cover catalogue.
export type CoverColorId = 'navy' | 'cobalt' | 'burgundy' | 'forest' | 'cognac' | 'obsidian';

export interface CoverThemeSpec {
  id: CoverColorId;
  labelEn: string;
  labelTh: string;
  swatch: string;
  leatherTop: string;
  leatherMid: string;
  leatherDeep: string;
  rimHex: string;
  spineBase: string;
  stitchRgba: string;
  debossDark: string;
  backTextRgba: string;
  foilStops: readonly [string, string, string, string, string];
}

export const PASSPORT_COVER_THEMES: readonly CoverThemeSpec[] = [
  {
    id: 'navy',
    labelEn: 'Deep Navy',
    labelTh: 'น้ำเงินกรมท่า',
    swatch: '#162d56',
    leatherTop: '#4268af',
    leatherMid: '#254783',
    leatherDeep: '#183464',
    rimHex: '#172e56',
    spineBase: '#254480',
    stitchRgba: 'rgba(181, 202, 234, 0.34)',
    debossDark: 'rgba(2, 7, 20, 0.75)',
    backTextRgba: 'rgba(210, 227, 245, 0.78)',
    foilStops: ['#a4b7d0', '#fbfcff', '#b9c8e1', '#ffffff', '#a6b9d2'],
  },
  {
    id: 'cobalt',
    labelEn: 'Cobalt Blue',
    labelTh: 'น้ำเงินโคบอลต์',
    swatch: '#2a52de',
    leatherTop: '#3b67f5',
    leatherMid: '#264dd4',
    leatherDeep: '#1a37a6',
    rimHex: '#1f3eb3',
    spineBase: '#2346c4',
    stitchRgba: 'rgba(220, 236, 255, 0.28)',
    debossDark: 'rgba(8, 16, 48, 0.58)',
    backTextRgba: 'rgba(230, 240, 255, 0.86)',
    foilStops: ['#d4e2fa', '#ffffff', '#b0c4e8', '#f5f9ff', '#9cb4de'],
  },
  {
    id: 'burgundy',
    labelEn: 'Oxblood Burgundy',
    labelTh: 'แดงเบอร์กันดี',
    swatch: '#a6263f',
    leatherTop: '#c4324f',
    leatherMid: '#9a2039',
    leatherDeep: '#6f1427',
    rimHex: '#821a2f',
    spineBase: '#8d1d34',
    stitchRgba: 'rgba(255, 226, 210, 0.26)',
    debossDark: 'rgba(32, 4, 10, 0.62)',
    backTextRgba: 'rgba(255, 236, 198, 0.86)',
    foilStops: ['#f0d69c', '#fff9e6', '#ccad68', '#faebc2', '#b5934c'],
  },
  {
    id: 'forest',
    labelEn: 'Emerald Pine',
    labelTh: 'เขียวมรกต',
    swatch: '#1c7351',
    leatherTop: '#268c64',
    leatherMid: '#186b4a',
    leatherDeep: '#0f4c34',
    rimHex: '#14593e',
    spineBase: '#166143',
    stitchRgba: 'rgba(226, 250, 234, 0.26)',
    debossDark: 'rgba(4, 20, 13, 0.62)',
    backTextRgba: 'rgba(248, 232, 188, 0.86)',
    foilStops: ['#edd394', '#fff8e2', '#c7a860', '#f8e8ba', '#b08e48'],
  },
  {
    id: 'cognac',
    labelEn: 'Saddle Cognac',
    labelTh: 'น้ำตาลคอนญัก',
    swatch: '#bf5a28',
    leatherTop: '#da6f36',
    leatherMid: '#b55422',
    leatherDeep: '#873a15',
    rimHex: '#9a441a',
    spineBase: '#a84b1e',
    stitchRgba: 'rgba(255, 238, 206, 0.32)',
    debossDark: 'rgba(36, 12, 4, 0.58)',
    backTextRgba: 'rgba(255, 240, 210, 0.88)',
    foilStops: ['#f4dca6', '#fffbeb', '#d1ae6c', '#fceec9', '#b89250'],
  },
  {
    id: 'obsidian',
    labelEn: 'Slate Graphite',
    labelTh: 'เทากราไฟต์',
    swatch: '#3a4252',
    leatherTop: '#4e586c',
    leatherMid: '#373e4d',
    leatherDeep: '#242934',
    rimHex: '#2e3442',
    spineBase: '#313847',
    stitchRgba: 'rgba(226, 234, 246, 0.24)',
    debossDark: 'rgba(4, 6, 10, 0.68)',
    backTextRgba: 'rgba(232, 238, 248, 0.84)',
    foilStops: ['#d6dfec', '#ffffff', '#a8b4c6', '#f2f6fc', '#94a2b6'],
  },
] as const;

export function getCoverTheme(id: string | null | undefined): CoverThemeSpec {
  return PASSPORT_COVER_THEMES.find((t) => t.id === id) ?? PASSPORT_COVER_THEMES[0];
}

export interface CoverPaint {
  id: string;
  labelEn: string;
  labelTh: string;
  swatch: string;
  ink: string;
  base: readonly [string, string, string];
  spine: string;
  rim: string;
  recess: string;
  foilStops?: CoverThemeSpec['foilStops'];
  stitch?: string;
  backInk?: string;
  sealInk?: string;
  grainBlend?: GlobalCompositeOperation;
}

const passportColors: CoverPaint[] = PASSPORT_COVER_THEMES.map(theme => ({
  id: theme.id, labelEn: theme.labelEn, labelTh: theme.labelTh,
  swatch: theme.swatch, ink: theme.foilStops[3], foilStops: theme.foilStops,
  base: [theme.leatherTop, theme.leatherMid, theme.leatherDeep],
  spine: theme.spineBase, rim: theme.rimHex, recess: theme.debossDark,
  stitch: theme.stitchRgba, backInk: theme.backTextRgba,
}));

// Keep the proof colours for existing ?material links. The first colour of
// each palette is the default when a reader picks that material for the first time.
export const coverSamples = [
  {
    id: 'passport', name: 'Passport', en: 'Pebbled leather', th: 'หนังลายเม็ด',
    proof: 'cobalt', colors: passportColors,
  },
  {
    id: 'grimoire', name: 'Grimoire', en: 'Aged leather', th: 'หนังเก่า',
    proof: 'oxblood', colors: [
      {
        id: 'oxblood', labelEn: 'Oxblood', labelTh: 'แดงเลือดหมู', swatch: '#55222a', ink: '#ebc37b',
        base: ['#853d3c', '#692931', '#49171e'], spine: '#461b20', rim: '#522424', recess: '#240c10',
        foilStops: ['#c3884e', '#ffe9ad', '#dfa55b', '#ebc37b', '#d19547'],
      },
      {
        id: 'moss', labelEn: 'Moss', labelTh: 'เขียวมอส', swatch: '#283f34', ink: '#edcf8b',
        base: ['#4a6650', '#304c3e', '#162e23'], spine: '#233a2c', rim: '#20362b', recess: '#0a1b11',
        foilStops: ['#bd9046', '#fff0bc', '#d6ae63', '#edcf8b', '#cb9f54'],
      },
      {
        id: 'chestnut', labelEn: 'Chestnut', labelTh: 'น้ำตาลเกาลัด', swatch: '#5d3825', ink: '#f5dba0',
        base: ['#94603d', '#71442b', '#4b2a1b'], spine: '#4b2c1c', rim: '#55341f', recess: '#2b150c',
        foilStops: ['#c18d57', '#fff1cf', '#e3b877', '#f5dba0', '#d6a26a'],
      },
    ],
  },
  {
    id: 'linen', name: 'Linen', en: 'Woven linen', th: 'ผ้าลินิน',
    proof: 'cobalt', colors: [
      {
        id: 'natural', labelEn: 'Natural', labelTh: 'ผ้าดิบ', swatch: '#e2d3b9', ink: '#922c1f',
        base: ['#eee3cd', '#e2d3b9', '#c4b295'], spine: '#c4b79d', rim: '#cfc0a6', recess: '#9e6853',
      },
      {
        id: 'cobalt', labelEn: 'Cobalt', labelTh: 'น้ำเงินโคบอลต์', swatch: '#2449a8', ink: '#fff0d1',
        base: ['#365dbc', '#2449a8', '#193786'], spine: '#1c408e', rim: '#1c3a87', recess: '#0e2457',
      },
      {
        id: 'vermilion', labelEn: 'Vermilion', labelTh: 'แดงชาด', swatch: '#c73921', ink: '#fff4d9',
        base: ['#d94d30', '#c73921', '#9f2513'], spine: '#a62a1b', rim: '#a53222', recess: '#711a0d',
      },
    ],
  },
  {
    id: 'thai-codex', name: 'Thai Codex', en: 'Mulberry paper', th: 'กระดาษสา',
    proof: 'ivory', colors: [
      {
        id: 'charcoal', labelEn: 'Charcoal', labelTh: 'ดำถ่าน', swatch: '#292825', ink: '#e4c37b', sealInk: '#e45136',
        base: ['#413e39', '#292825', '#191815'], spine: '#38342b', rim: '#493e30', recess: '#957b4e',
      },
      {
        id: 'ivory', labelEn: 'Ivory', labelTh: 'งาช้าง', swatch: '#f1e9d5', ink: '#704815', grainBlend: 'multiply',
        base: ['#faf3db', '#f1e9d5', '#ddcdac'], spine: '#b99760', rim: '#c4a772', recess: '#99713c',
      },
      {
        id: 'earth', labelEn: 'Earth', labelTh: 'น้ำตาลดิน', swatch: '#805238', ink: '#ffe49d', sealInk: '#ff8961',
        base: ['#85563d', '#70432a', '#54311d'], spine: '#69442e', rim: '#6c402a', recess: '#d4aa65',
      },
    ],
  },
  {
    id: 'industrial', name: 'Industrial', en: 'Brushed aluminium', th: 'อะลูมิเนียมขัดลาย',
    proof: 'silver', colors: [
      {
        id: 'silver', labelEn: 'Silver', labelTh: 'เงิน', swatch: '#c7cacc', ink: '#262b30',
        base: ['#d9dde2', '#c7cacc', '#adb4bd'], spine: '#a5abb4', rim: '#b9bfc7', recess: '#454c54',
      },
      {
        id: 'gunmetal', labelEn: 'Gunmetal', labelTh: 'เทาเหล็ก', swatch: '#424951', ink: '#e2e7e9',
        base: ['#616972', '#424951', '#292e35'], spine: '#363d45', rim: '#49505a', recess: '#161c22',
      },
      {
        id: 'bronze', labelEn: 'Bronze', labelTh: 'บรอนซ์', swatch: '#b6855e', ink: '#211a15',
        base: ['#dbad83', '#b6855e', '#906344'], spine: '#956749', rim: '#be8d68', recess: '#4f3724',
      },
    ],
  },
] as const satisfies readonly {
  id: string; name: string; en: string; th: string; proof: string; colors: readonly CoverPaint[];
}[];

export type CoverMaterial = typeof coverSamples[number]['id'];
export type CoverSelection = { material: CoverMaterial; color: CoverPaint };

type Finish = {
  metalness: number;
  roughness: number;
};
type BoardFinish = Finish & { bumpScale: number; envMapIntensity: number };

// Only the front board has separate foil and paper masks. Keep the other
// surfaces consistent when looking at the spine or turning the book over.
export const finishes = {
  passport: {
    front: { bumpScale: 0.045, metalness: 0.72, roughness: 0.92, envMapIntensity: 1.55 },
    back: { bumpScale: 0.048, metalness: 0.04, roughness: 0.78, envMapIntensity: 0.6 },
    rim: { metalness: 0.05, roughness: 0.76 },
  },
  grimoire: {
    front: { bumpScale: 0.039, metalness: 0.62, roughness: 0.91, envMapIntensity: 1.38 },
    back: { bumpScale: 0.036, metalness: 0.08, roughness: 0.76, envMapIntensity: 0.65 },
    rim: { metalness: 0.05, roughness: 0.71 },
  },
  'thai-codex': {
    front: { bumpScale: 0.022, metalness: 0.7, roughness: 0.98, envMapIntensity: 0.95 },
    back: { bumpScale: 0.022, metalness: 0, roughness: 0.93, envMapIntensity: 0.45 },
    rim: { metalness: 0, roughness: 0.92 },
  },
  linen: {
    front: { bumpScale: 0.018, metalness: 0, roughness: 0.99, envMapIntensity: 0.36 },
    back: { bumpScale: 0.018, metalness: 0, roughness: 0.96, envMapIntensity: 0.36 },
    rim: { metalness: 0, roughness: 0.94 },
  },
  industrial: {
    front: { bumpScale: 0.008, metalness: 0.66, roughness: 0.42, envMapIntensity: 1.22 },
    back: { bumpScale: 0.008, metalness: 0.66, roughness: 0.35, envMapIntensity: 1.15 },
    rim: { metalness: 0.86, roughness: 0.27 },
  },
} satisfies Record<CoverMaterial, { front: BoardFinish; back: BoardFinish; rim: Finish }>;

export interface CoverPreferences {
  active: CoverMaterial;
  colors: Record<CoverMaterial, string>;
}

export function resolveCover(material: unknown, color?: unknown): CoverSelection {
  const skin = coverSamples.find(s => s.id === material);
  if (!skin) return { material: 'passport', color: passportColors[0] };
  return { material: skin.id, color: skin.colors.find(c => c.id === color) ?? skin.colors[0] };
}

export function readPreferences(raw: string | null, legacy: string | null): CoverPreferences {
  let saved: Partial<CoverPreferences> = {};
  if (raw) {
    try { saved = JSON.parse(raw) ?? {}; } catch { /* Restore the default palette. */ }
  }
  const colors = {} as CoverPreferences['colors'];
  for (const skin of coverSamples) {
    const id = !raw && skin.id === 'passport' ? legacy : saved.colors?.[skin.id];
    colors[skin.id] = resolveCover(skin.id, id).color.id;
  }
  return { active: resolveCover(saved.active).material, colors };
}
