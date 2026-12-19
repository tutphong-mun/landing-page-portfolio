import type { BookFormat } from '../../data/book-format';

export const ART_W = 1024;
export const ART_H = 1424;
export const BEVEL = 0.008;

// Keep the pixel budget per texture constant. Only the stock bleeds to the
// edges. One uniform transform maps the original type, photos and hit areas.
function printLayout(width: number, height: number) {
  const ratio = width / height;
  const w = Math.round(Math.sqrt(ART_W * ART_H * ratio));
  const h = Math.round(Math.sqrt(ART_W * ART_H / ratio));
  const scale = Math.min(w / ART_W, h / ART_H);
  const x = (w - ART_W * scale) / 2;
  const y = (h - ART_H * scale) / 2;
  return {
    w, h, scale, x, y,
    toArt(u: number, v: number) {
      return { px: (u * w - x) / scale, py: ((1 - v) * h - y) / scale };
    },
  };
}

export function measureBook(format: BookFormat, sheetCount: number) {
  const { width, height, overhang, cornerRadius, coverThickness, spineThickness } = format;
  const board = coverThickness + BEVEL * 2;
  const stackTop = spineThickness - board;
  const base = board + 0.014;
  const paper = stackTop - base - 0.017;
  if (![width, height, overhang, coverThickness, spineThickness, format.closedScale, format.openedScale]
    .every(n => Number.isFinite(n) && n > 0) ||
    !(cornerRadius >= 0 && cornerRadius <= Math.min(width, height) / 2) ||
    !(paper > 0) || !Number.isInteger(sheetCount) || sheetCount < 0) {
    throw new RangeError('Invalid book dimensions or insufficient spine clearance for ' + format.name);
  }
  const coverW = width + overhang;
  const coverH = height + overhang * 2;
  return {
    ...format, board, stackTop, base, paper, coverW, coverH,
    step: paper / Math.max(sheetCount, 1),
    page: printLayout(width, height),
    cover: printLayout(coverW, coverH),
  };
}

export type BookSize = ReturnType<typeof measureBook>;

// Reserve room for the toolbar, pager, perspective and the maximum zoom.
// Apply a common reduction so the closed/open ratio survives small screens.
export function fitBook(size: BookSize, viewW: number, viewH: number, screenH: number, maxZoom: number) {
  const safeH = viewH * Math.max(0.4, 1 - 132 / screenH) * 0.95;
  const safeW = viewW * 0.94;
  const heightFit = safeH / (size.coverH * Math.max(size.closedScale, size.openedScale));
  const widthFit = safeW / Math.max(
    (size.coverW + 0.84) * size.closedScale,
    (size.coverW * 2 + 0.4) * size.openedScale,
  );
  return Math.min(1, widthFit / maxZoom, heightFit / maxZoom);
}
