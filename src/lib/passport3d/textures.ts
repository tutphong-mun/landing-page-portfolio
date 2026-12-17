/**
 * Procedural PBR & Stateful Bilingual Editorial Canvas Texture Generators
 * for Web Portfolio 3.0 (3D WebGPU/WebGL2).
 *
 * Strictly imports all Three.js symbols from 'three/webgpu'.
 */
import * as THREE from 'three/webgpu';
import { CONTACT_REGIONS, drawInnerPage, STOCK } from './inner-pages';
import { drawWorkPage, WORK_IMAGES, WORK_PAGES } from './work-pages';

const PAGE_W_PX = 1024;
const PAGE_H_PX = 1424;

/* ── Cached Image Loader (Instant Re-Draws) ── */
const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
const loadedImages = new Map<string, HTMLImageElement | null>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  const existing = imageCache.get(src);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImages.set(src, img);
      resolve(img);
    };
    img.onerror = () => {
      loadedImages.set(src, null);
      resolve(null);
    };
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}

function getCachedImg(src: string): HTMLImageElement | null {
  return loadedImages.get(src) ?? null;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function toTexture(canvas: HTMLCanvasElement, srgb = true, maxAniso = 8): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ── 1. Architectural Cutting Mat Texture (2048 × 1280) ── */
export async function createCuttingMatTexture(
  darkMode: boolean,
  maxAniso = 8,
): Promise<THREE.CanvasTexture> {
  const W = 2048;
  const H = 1280;
  const [c, ctx] = makeCanvas(W, H);

  const grad = ctx.createRadialGradient(W * 0.48, H * 0.44, 140, W * 0.5, H * 0.5, W * 0.74);
  if (darkMode) {
    grad.addColorStop(0, '#1c372d');
    grad.addColorStop(0.55, '#11241d');
    grad.addColorStop(1, '#07100c');
  } else {
    grad.addColorStop(0, '#368254');
    grad.addColorStop(0.52, '#286842');
    grad.addColorStop(1, '#184229');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const grain = await loadImage('/media/passport/mat-grain-overlay.webp');
  if (grain) {
    ctx.save();
    ctx.globalAlpha = darkMode ? 0.35 : 0.5;
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(grain, 0, 0, W, H);
    ctx.restore();
  }

  const padX = 116;
  const padY = 88;
  const gridW = W - padX * 2;
  const gridH = H - padY * 2;
  const cols = 22;
  const rows = 12;
  const stepX = gridW / cols;
  const stepY = gridH / rows;

  const lineBase = darkMode ? 'rgba(166, 212, 192,' : 'rgba(236, 252, 242,';

  ctx.strokeStyle = `${lineBase} 0.14)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= cols; i++) {
    const x = padX + i * stepX;
    ctx.moveTo(x, padY);
    ctx.lineTo(x, padY + gridH);
  }
  for (let j = 0; j <= rows; j++) {
    const y = padY + j * stepY;
    ctx.moveTo(padX, y);
    ctx.lineTo(padX + gridW, y);
  }
  ctx.stroke();

  ctx.strokeStyle = `${lineBase} 0.24)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < cols; i++) {
    for (let j = 1; j < rows; j++) {
      const cx = padX + i * stepX;
      const cy = padY + j * stepY;
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(cx + 4, cy);
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx, cy + 4);
    }
  }
  ctx.stroke();

  ctx.strokeStyle = `${lineBase} 0.56)`;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(padX, padY, gridW, gridH);

  ctx.strokeStyle = `${lineBase} 0.52)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  const sub = 10;
  for (let i = 0; i <= cols * sub; i++) {
    const x = padX + (i / sub) * stepX;
    const isMajor = i % sub === 0;
    const isMid = i % (sub / 2) === 0;
    const len = isMajor ? 14 : isMid ? 9 : 5;
    ctx.moveTo(x, padY);
    ctx.lineTo(x, padY - len);
    ctx.moveTo(x, padY + gridH);
    ctx.lineTo(x, padY + gridH + len);
  }
  for (let j = 0; j <= rows * sub; j++) {
    const y = padY + (j / sub) * stepY;
    const isMajor = j % sub === 0;
    const isMid = j % (sub / 2) === 0;
    const len = isMajor ? 14 : isMid ? 9 : 5;
    ctx.moveTo(padX, y);
    ctx.lineTo(padX - len, y);
    ctx.moveTo(padX + gridW, y);
    ctx.lineTo(padX + gridW + len, y);
  }
  ctx.stroke();

  ctx.fillStyle = `${lineBase} 0.68)`;
  ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 1; i < cols; i++) {
    const x = padX + i * stepX;
    ctx.fillText(String(i), x, padY - 28);
    ctx.fillText(String(i), x, padY + gridH + 28);
  }
  for (let j = 1; j < rows; j++) {
    const y = padY + j * stepY;
    ctx.fillText(String(j), padX - 30, y);
    ctx.fillText(String(j), padX + gridW + 30, y);
  }

  return toTexture(c, true, maxAniso);
}

/* ── 2. PBR Multi-Color Leather Cover Maps ── */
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

export interface CoverPbrTextures {
  frontMap: THREE.CanvasTexture;
  frontBump: THREE.CanvasTexture;
  frontMetalness: THREE.CanvasTexture;
  frontRoughness: THREE.CanvasTexture;
  backMap: THREE.CanvasTexture;
  backBump: THREE.CanvasTexture;
  spineMap: THREE.CanvasTexture;
  spineBump: THREE.CanvasTexture;
  setColor: (colorId: CoverColorId) => CoverThemeSpec;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const [c, ctx] = makeCanvas(W, H);
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.12, W * 0.5, H * 0.5, W * 0.5);
  g.addColorStop(0, 'rgba(4, 14, 9, 0.56)');
  g.addColorStop(0.55, 'rgba(4, 14, 9, 0.30)');
  g.addColorStop(0.82, 'rgba(4, 14, 9, 0.08)');
  g.addColorStop(1, 'rgba(4, 14, 9, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return toTexture(c, false, 4);
}

function drawDottedT(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: string | CanvasGradient,
) {
  const rows = [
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
  const cols = rows[0].length;
  const rCount = rows.length;
  const spacing = scale / cols;
  const startX = cx - (cols * spacing) / 2 + spacing / 2;
  const startY = cy - (rCount * spacing) / 2 + spacing / 2;

  ctx.fillStyle = fill;
  for (let r = 0; r < rCount; r++) {
    for (let k = 0; k < cols; k++) {
      if (rows[r][k] === '1') {
        const px = startX + k * spacing;
        const py = startY + r * spacing;
        const radius = spacing * 0.36;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export async function createCoverPbrTextures(
  initialColor: CoverColorId = PASSPORT_COVER_THEMES[0].id,
  maxAniso = 8,
): Promise<CoverPbrTextures> {
  const W = PAGE_W_PX;
  const H = PAGE_H_PX;
  // Rasterize the same typeface into every PBR channel, including on a cold load.
  const titleFont = '700 92px "Space Grotesk", system-ui, sans-serif';
  const [leatherImg] = await Promise.all([
    loadImage('/media/passport/leather-cobalt.webp'),
    document.fonts.load(titleFont, 'DESIGNER PASSPORT').catch(() => []),
  ]);

  // Pre-build a neutral high-contrast grayscale pebble grain canvas so all leather colors render cleanly
  const [grainC, grainCtx] = makeCanvas(W, H);
  grainCtx.fillStyle = '#808080';
  grainCtx.fillRect(0, 0, W, H);
  if (leatherImg) {
    const scale = Math.max(W / leatherImg.width, H / leatherImg.height) * 1.08;
    const dw = leatherImg.width * scale;
    const dh = leatherImg.height * scale;
    grainCtx.save();
    grainCtx.filter = 'grayscale(1) contrast(1.65) brightness(1.04)';
    grainCtx.drawImage(leatherImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    grainCtx.restore();
  }

  const [fMapC, fMap] = makeCanvas(W, H);
  const [bMapC, bMap] = makeCanvas(W, H);
  const [spMapC, spMap] = makeCanvas(256, 1024);

  type CoverContext = CanvasRenderingContext2D;
  const grooveX = 62;
  const backMark = 286;
  const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

  // One die keeps the silver/gold ink, height, metalness and polish in register.
  const stamp = (ctx: CoverContext, fill: string | CanvasGradient, dy = 0) => {
    ctx.save();
    ctx.translate(0, dy);
    ctx.fillStyle = fill;
    ctx.font = `600 24px ${mono}`;
    ctx.textAlign = 'left';
    ctx.fillText('TUTPHONG', 102, 101);
    ctx.textAlign = 'right';
    ctx.fillText('2026', W - 70, 101);
    ctx.textAlign = 'center';
    ctx.font = titleFont;
    ctx.fillText('DESIGNER', W * 0.525, 302);
    ctx.fillText('PASSPORT', W * 0.525, 390);
    drawDottedT(ctx, W * 0.525, H * 0.57, 394, fill);
    ctx.font = `600 26px ${mono}`;
    ctx.fillText('TUTPHONG MUNGKALAKUL', W * 0.525, H - 113);
    ctx.restore();
  };

  const leather = (ctx: CoverContext, theme: CoverThemeSpec, back = false) => {
    const base = ctx.createLinearGradient(0, 0, W * 0.8, H);
    base.addColorStop(0, theme.leatherTop);
    base.addColorStop(0.52, theme.leatherMid);
    base.addColorStop(1, theme.leatherDeep);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.72;
    ctx.drawImage(grainC, 0, 0);
    ctx.restore();

    // Mirror the hinge on the back board while keeping the light at upper left.
    const x = back ? W - grooveX : grooveX;
    const joint = ctx.createLinearGradient(x - 25, 0, x + 25, 0);
    joint.addColorStop(0, 'transparent');
    joint.addColorStop(0.16, 'rgba(255,255,255,0.09)');
    joint.addColorStop(0.34, 'rgba(0,0,0,0.26)');
    joint.addColorStop(0.5, 'rgba(0,0,0,0.67)');
    joint.addColorStop(0.65, 'rgba(0,0,0,0.18)');
    joint.addColorStop(0.74, 'rgba(255,255,255,0.17)');
    joint.addColorStop(1, 'transparent');
    ctx.fillStyle = joint;
    ctx.fillRect(x - 25, 0, 50, H);

    // Rolled leather lip and a recessed line of thread just inside it.
    ctx.save();
    const contour = (pad: number) => {
      const r = 84 - pad;
      ctx.beginPath();
      ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, back ? [r, 6, 6, r] : [6, r, r, 6]);
    };
    const edge = ctx.createLinearGradient(0, 0, W, H);
    edge.addColorStop(0, 'rgba(255,255,255,0.32)');
    edge.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    edge.addColorStop(1, 'rgba(0,0,0,0.46)');
    contour(6);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 4;
    ctx.stroke();
    contour(26);
    ctx.strokeStyle = 'rgba(0,0,0,0.23)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = theme.stitchRgba;
    ctx.stroke();
    ctx.restore();
  };

  const paintCoverMaps = (theme: CoverThemeSpec) => {
    leather(fMap, theme);
    const foil = fMap.createLinearGradient(W * 0.1, H * 0.08, W * 0.9, H * 0.92);
    // Break up the long reflection across the type and the dotted mark.
    const [cool, white, mid, light, shade] = theme.foilStops;
    foil.addColorStop(0, cool);
    foil.addColorStop(0.21, white);
    foil.addColorStop(0.31, mid);
    foil.addColorStop(0.46, light);
    foil.addColorStop(0.56, shade);
    foil.addColorStop(0.68, white);
    foil.addColorStop(1, mid);
    stamp(fMap, theme.debossDark, -3);
    stamp(fMap, 'rgba(255,255,255,0.32)', 2);
    stamp(fMap, foil);

    leather(bMap, theme, true);
    const bx = W * 0.475;
    const by = H * 0.5;
    drawDottedT(bMap, bx, by + 4, backMark, 'rgba(255,255,255,0.23)');
    drawDottedT(bMap, bx, by - 3, backMark, theme.debossDark);
    drawDottedT(bMap, bx, by, backMark, theme.debossDark);
    bMap.fillStyle = theme.backTextRgba;
    bMap.textAlign = 'center';
    bMap.font = `600 22px ${mono}`;
    bMap.fillText('TUTPHONG  ·  DESIGNER PASSPORT', bx, H - 96);

    spMap.fillStyle = theme.spineBase;
    spMap.fillRect(0, 0, 256, 1024);
    spMap.save();
    spMap.globalCompositeOperation = 'overlay';
    spMap.globalAlpha = 0.72;
    spMap.drawImage(grainC, 0, 0);
    spMap.restore();
  };
  paintCoverMaps(getCoverTheme(initialColor));

  // The height and finish maps do not depend on dye. Upload once per book.
  const leatherHeight = (ctx: CoverContext, x: number) => {
    // Leave height below the grain for the stamped recesses.
    ctx.fillStyle = '#777';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.72;
    ctx.drawImage(grainC, 0, 0);
    ctx.globalAlpha = 1;
    const crease = ctx.createLinearGradient(x - 18, 0, x + 18, 0);
    crease.addColorStop(0, 'transparent');
    crease.addColorStop(0.5, 'rgba(0,0,0,0.92)');
    crease.addColorStop(1, 'transparent');
    ctx.fillStyle = crease;
    ctx.fillRect(x - 18, 0, 36, H);
  };
  const [fBumpC, fBump] = makeCanvas(W, H);
  leatherHeight(fBump, grooveX);
  stamp(fBump, '#303030');
  const [bBumpC, bBump] = makeCanvas(W, H);
  leatherHeight(bBump, W - grooveX);
  drawDottedT(bBump, W * 0.475, H * 0.5, backMark, '#141414');

  const [fMetC, fMet] = makeCanvas(W, H);
  fMet.fillStyle = '#000';
  fMet.fillRect(0, 0, W, H);
  stamp(fMet, '#fff');

  const [fRghC, fRgh] = makeCanvas(W, H);
  fRgh.fillStyle = '#d4d4d4';
  fRgh.fillRect(0, 0, W, H);
  fRgh.globalAlpha = 0.24;
  fRgh.drawImage(grainC, 0, 0);
  fRgh.globalAlpha = 1;
  stamp(fRgh, '#515151');

  const [spBumpC, spBump] = makeCanvas(256, 1024);
  spBump.drawImage(grainC, 0, 0);

  const frontMap = toTexture(fMapC, true, maxAniso);
  const backMap = toTexture(bMapC, true, maxAniso);
  const spineMap = toTexture(spMapC, true, maxAniso);

  return {
    frontMap,
    frontBump: toTexture(fBumpC, false, maxAniso),
    frontMetalness: toTexture(fMetC, false, maxAniso),
    frontRoughness: toTexture(fRghC, false, maxAniso),
    backMap,
    backBump: toTexture(bBumpC, false, maxAniso),
    spineMap,
    spineBump: toTexture(spBumpC, false, maxAniso),
    setColor(colorId: CoverColorId) {
      const nextTheme = getCoverTheme(colorId);
      paintCoverMaps(nextTheme);
      frontMap.needsUpdate = true;
      backMap.needsUpdate = true;
      spineMap.needsUpdate = true;
      return nextTheme;
    },
  };
}

/* ── 3. Page Alpha Map (Sharp Spine edge, Rounded Fore-Edge) ── */
export function createPageAlphaMap(side: 'right' | 'left' = 'right'): THREE.CanvasTexture {
  const W = 512;
  const H = 712;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  const radii: [number, number, number, number] =
    side === 'right' ? [0, 46, 46, 0] : [46, 0, 0, 46];
  ctx.roundRect(0, 0, W, H, radii);
  ctx.fill();
  return toTexture(c, false, 4);
}

/* ── 4. Hitbox Contracts & Stateful Bilingual Inner Page Texture Store ── */
export type PageKey =
  | 's1Left'
  | 's1Right'
  | 's2Left'
  | 's2Right'
  | 's3Left'
  | 's3Right'
  | 's4Left'
  | 's4Right'
  | 's5Left'
  | 's5Right'
  | 's6Left'
  | 's6Right';

export interface HitRegion {
  id: string;
  kind: 'project' | 'email' | 'link';
  labelEn: string;
  labelTh: string;
  slug?: string;
  href?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  angle?: number;
  radius?: number;
}

export const PAGE_HIT_REGIONS: Partial<Record<PageKey, readonly HitRegion[]>> = {
  ...WORK_PAGES,
  ...CONTACT_REGIONS,
};

export interface PageRenderState {
  lang: 'en' | 'th';
  visited: ReadonlySet<string>;
  hoveredId: string | null;
  entrySlug: string | null;
  copiedEmail: boolean;
  copyFailed?: boolean;
}

export interface InnerPageTextureStore {
  textures: Record<PageKey, THREE.CanvasTexture>;
  redrawPage(key: PageKey, state: PageRenderState): void;
  redrawAll(state: PageRenderState): void;
  dispose(): void;
}

function drawPaperBase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  bg: string,
  grain: HTMLImageElement | null,
  side: 'left' | 'right',
) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (grain) {
    const pat = ctx.createPattern(grain, 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // Deep realistic spine binding gutter shadow + subtle page arch highlight
  const gutterW = 132;
  const gX0 = side === 'left' ? W : 0;
  const gX1 = side === 'left' ? W - gutterW : gutterW;
  const g = ctx.createLinearGradient(gX0, 0, gX1, 0);
  g.addColorStop(0, 'rgba(12, 16, 26, 0.36)');
  g.addColorStop(0.22, 'rgba(12, 16, 26, 0.16)');
  g.addColorStop(0.55, 'rgba(12, 16, 26, 0.04)');
  g.addColorStop(0.82, 'rgba(255, 255, 255, 0.07)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(side === 'left' ? W - gutterW : 0, 0, gutterW, H);

  // Subtle fore-edge shading so page edges read with tangible depth
  const edgeW = 22;
  const eX0 = side === 'left' ? 0 : W;
  const eX1 = side === 'left' ? edgeW : W - edgeW;
  const eg = ctx.createLinearGradient(eX0, 0, eX1, 0);
  eg.addColorStop(0, 'rgba(14, 16, 24, 0.11)');
  eg.addColorStop(1, 'rgba(14, 16, 24, 0)');
  ctx.fillStyle = eg;
  ctx.fillRect(side === 'left' ? 0 : W - edgeW, 0, edgeW, H);

  if (side === 'right') {
    ctx.save();
    ctx.fillStyle = 'rgba(22, 26, 36, 0.16)';
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const word = 'TUTPHONG';
    for (let i = 0; i < word.length; i++) {
      ctx.fillText(word[i], W - 36, 150 + i * 38);
    }
    ctx.restore();
  }
}

export async function createInnerPageTextureStore(
  initialState: PageRenderState,
  maxAniso = 8,
): Promise<InnerPageTextureStore> {
  await Promise.all([
    loadImage('/media/passport/paper-grain.webp'),
    loadImage('/media/passport/profile-halftone.webp'),
    ...[500, 700].flatMap(weight => [
      document.fonts.load(weight + ' 36px "Space Grotesk"', 'Passport').catch(() => []),
      document.fonts.load(weight + ' 36px "IBM Plex Sans Thai"', 'ปั้น').catch(() => []),
    ]),
    ...WORK_IMAGES.map(loadImage),
  ]);

  const W = PAGE_W_PX;
  const H = PAGE_H_PX;

  const keys: PageKey[] = [
    's1Left',
    's1Right',
    's2Left',
    's2Right',
    's3Left',
    's3Right',
    's4Left',
    's4Right',
    's5Left',
    's5Right',
    's6Left',
    's6Right',
  ];

  const canvases = {} as Record<PageKey, HTMLCanvasElement>;
  const ctxs = {} as Record<PageKey, CanvasRenderingContext2D>;
  const textures = {} as Record<PageKey, THREE.CanvasTexture>;

  for (const k of keys) {
    const [c, ctx] = makeCanvas(W, H);
    canvases[k] = c;
    ctxs[k] = ctx;
    textures[k] = toTexture(c, true, maxAniso);
  }

  const drawPage = (key: PageKey, state: PageRenderState) => {
    const ctx = ctxs[key];
    const grain = getCachedImg('/media/passport/paper-grain.webp');
    const halftone = getCachedImg('/media/passport/profile-halftone.webp');

    switch (key) {
      case 's2Left':
      case 's2Right':
      case 's3Left':
      case 's3Right': {
        const stock = key === 's3Left' ? '#eff3db' : key === 's3Right' ? '#b4e2cf' : '#e43639';
        drawPaperBase(ctx, W, H, stock, grain, key.endsWith('Left') ? 'left' : 'right');
        drawWorkPage(ctx, key, state, getCachedImg, grain);
        break;
      }

      default:
        drawPaperBase(ctx, W, H, STOCK[key], grain, key.endsWith('Left') ? 'left' : 'right');
        drawInnerPage(ctx, key, state, halftone);
    }

    textures[key].needsUpdate = true;
  };

  const redrawPage = (key: PageKey, state: PageRenderState) => {
    drawPage(key, state);
  };

  const redrawAll = (state: PageRenderState) => {
    keys.forEach((k) => drawPage(k, state));
  };

  redrawAll(initialState);

  return {
    textures,
    redrawPage,
    redrawAll,
    dispose() {
      keys.forEach((k) => textures[k].dispose());
    },
  };
}

/* ── 5. Load Sticker / Postcard Texture ── */
// Seen through the reverse of the card, the printed face would read backwards.
export function createPostcardReverse(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 348);
  ctx.fillStyle = '#efe5cd';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#a59984';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(16, 14, 44, 54);
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(68, 45, 27, 0, Math.PI * 2);
  ctx.arc(68, 45, 23, 0, Math.PI * 2);
  ctx.stroke();
  for (const y of [37, 44, 51]) {
    ctx.beginPath();
    ctx.moveTo(72, y);
    ctx.bezierCurveTo(92, y - 14, 113, y + 14, 134, y);
    ctx.stroke();
  }
  return toTexture(canvas);
}

export async function loadStickerTexture(
  src: string,
  maxAniso = 8,
): Promise<THREE.Texture | null> {
  const img = await loadImage(src);
  if (!img) return null;
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
