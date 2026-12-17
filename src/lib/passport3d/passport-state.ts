// Shared by the HTML story and desktop scene. Keep this module renderer-free.
export interface Passport3dSpreadMeta {
  index: number;
  id: string;
  labelEn: string;
  labelTh: string;
}

export const PASSPORT_3D_SPREADS: readonly Passport3dSpreadMeta[] = [
  { index: 0, id: 'cover', labelEn: 'Cover', labelTh: 'หน้าปก' },
  { index: 1, id: 'profile', labelEn: 'Profile', labelTh: 'ประวัติ' },
  { index: 2, id: 'work-a', labelEn: 'Work I', labelTh: 'ผลงาน I' },
  { index: 3, id: 'work-b', labelEn: 'Work II', labelTh: 'ผลงาน II' },
  { index: 4, id: 'experience', labelEn: 'Experience', labelTh: 'ประสบการณ์' },
  { index: 5, id: 'skills', labelEn: 'Skills', labelTh: 'ทักษะ' },
  { index: 6, id: 'contact', labelEn: 'Contact', labelTh: 'ติดต่อ' },
  { index: 7, id: 'back', labelEn: 'Back', labelTh: 'ปกหลัง' },
] as const;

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

export const DOTTED_T = [
  '....111.....',
  '....111.....',
  '....111.....',
  '.1111111111.',
  '.1111111111.',
  '....111.....',
  '....111.....',
  '....111.....',
  '....111.....',
  '....111.....',
  '....1111..1.',
  '.....111111.',
  '......1111..',
];

const VISITED_STORAGE_KEY = 'pp-visited-projects';
const COVER_COLOR_STORAGE_KEY = 'pp-cover-color';
export const HASH_PREFIX = '#passport-';

export function loadVisitedSlugs(): Set<string> {
  try {
    const raw = localStorage.getItem(VISITED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((s): s is string => typeof s === 'string'));
    }
  } catch {}
  return new Set();
}

export function saveVisitedSlugs(set: Set<string>) {
  try {
    localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify([...set]));
  } catch {}
}

export function loadCoverColor(): CoverColorId {
  try {
    const raw = localStorage.getItem(COVER_COLOR_STORAGE_KEY);
    return getCoverTheme(raw).id;
  } catch {
    return PASSPORT_COVER_THEMES[0].id;
  }
}

export function saveCoverColor(colorId: CoverColorId) {
  try {
    localStorage.setItem(COVER_COLOR_STORAGE_KEY, colorId);
  } catch {}
}

export function parseHashSpread(): number | null {
  const hash = window.location.hash;
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
  const id = hash.slice(HASH_PREFIX.length).trim().toLowerCase();
  const found = PASSPORT_3D_SPREADS.find((s) => s.id === id);
  return found ? found.index : null;
}
