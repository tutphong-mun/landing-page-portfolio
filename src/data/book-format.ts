// One unit system for the 3D page, board and closed spine. Scales are
// multipliers of the desk view, independent of the visitor's zoom.
export interface BookFormat {
  name: string;
  width: number;
  height: number;
  overhang: number;
  coverThickness: number;
  spineThickness: number;
  cornerRadius: number;
  closedScale: number;
  openedScale: number;
}

const passport: BookFormat = {
  name: 'Passport',
  width: 3.12,
  height: 4.34,
  overhang: 0.095,
  coverThickness: 0.068,
  spineThickness: 0.269,
  cornerRadius: 0.28,
  closedScale: 0.96,
  openedScale: 1,
};

// Physical dimensions only. The design determines page order and binding.
export const formats = {
  passport,
  grimoire: {
    ...passport, name: 'Grimoire', width: 3.66, height: 4.62, overhang: 0.13,
    coverThickness: 0.135, spineThickness: 0.62, cornerRadius: 0.075,
    closedScale: 0.85, openedScale: 0.92,
  },
  spellbook: {
    ...passport, name: 'Spellbook', width: 2.92, height: 4.56,
    coverThickness: 0.105, spineThickness: 0.46, cornerRadius: 0.34,
    closedScale: 0.88, openedScale: 0.94,
  },
  archive: {
    ...passport, name: 'Visual Archive', width: 4.24, height: 4.08, overhang: 0.07,
    coverThickness: 0.055, spineThickness: 0.29, cornerRadius: 0.045,
    closedScale: 1.02, openedScale: 0.96,
  },
  binder: {
    ...passport, name: 'Industrial Binder', width: 3.62, height: 4.36, overhang: 0.14,
    coverThickness: 0.088, spineThickness: 0.52, cornerRadius: 0.06,
    closedScale: 0.92, openedScale: 0.96,
  },
  notes: {
    ...passport, name: 'Field Notes', width: 2.54, height: 3.88, overhang: 0.055,
    coverThickness: 0.035, spineThickness: 0.17, cornerRadius: 0.2,
    closedScale: 0.86, openedScale: 1.07,
  },
  a5: {
    name: 'A5', width: 2.96, height: 4.2, overhang: 0.052,
    coverThickness: 0.024, spineThickness: 0.20, cornerRadius: 0.05,
    closedScale: 1, openedScale: 1,
  },
} satisfies Record<string, BookFormat>;

export type FormatId = keyof typeof formats;
export const defaultFormat: FormatId = 'a5';
export const zoomRange = { min: 70, max: 110, step: 5 };

export function formatId(value: string | null): FormatId {
  return value && Object.hasOwn(formats, value) ? value as FormatId : defaultFormat;
}
