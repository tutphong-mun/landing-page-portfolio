// Shared by the HTML story and desktop scene. Keep this module renderer-free.
export interface Passport3dSpreadMeta {
  index: number;
  id: string;
  labelEn: string;
  labelTh: string;
}

import { book } from '../../data/passport-book';
export const PASSPORT_3D_SPREADS: readonly Passport3dSpreadMeta[] = book.navigation;

import { getCoverTheme, PASSPORT_COVER_THEMES, type CoverColorId } from '../../data/passport-colors';
export { getCoverTheme, PASSPORT_COVER_THEMES, type CoverColorId };
export type { CoverThemeSpec } from '../../data/passport-colors';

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
