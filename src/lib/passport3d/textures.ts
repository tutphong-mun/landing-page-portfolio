/**
 * Procedural PBR & Stateful Bilingual Editorial Canvas Texture Generators
 * for Web Portfolio 3.0 (3D WebGPU/WebGL2).
 *
 * Strictly imports all Three.js symbols from 'three/webgpu'.
 */
import * as THREE from 'three/webgpu';
import { generatePassportMrz } from '../mrz';
import { projects } from '../../data/projects';
import { contact, education, experience, profile, skills } from '../../data/site';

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
  maxLines = 4,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let curY = y;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      count++;
      if (count >= maxLines) {
        ctx.fillText(`${line}…`, x, curY);
        return curY + lineH;
      }
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineH;
  }
  return curY;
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
}

export const PAGE_HIT_REGIONS: Partial<Record<PageKey, readonly HitRegion[]>> = {
  s2Left: [
    {
      id: 'k2o',
      kind: 'project',
      slug: 'k2o',
      labelEn: 'Open 01 · K2O Songkran Music Festival',
      labelTh: 'เปิดอ่าน 01 · K2O Songkran Music Festival',
      x: 100,
      y: 180,
      w: 780,
      h: 520,
    },
    {
      id: 'startup-standup',
      kind: 'project',
      slug: 'startup-standup',
      labelEn: 'Open 02 · Startup Standup Comedy',
      labelTh: 'เปิดอ่าน 02 · Startup Standup Comedy',
      x: 100,
      y: 760,
      w: 780,
      h: 520,
    },
  ],
  s2Right: [
    {
      id: 'thumbnails-posters',
      kind: 'project',
      slug: 'thumbnails-posters',
      labelEn: 'Open 03 · Thumbnails & Posters',
      labelTh: 'เปิดอ่าน 03 · Thumbnails & Posters',
      x: 130,
      y: 180,
      w: 780,
      h: 520,
    },
    {
      id: 'visual-content',
      kind: 'project',
      slug: 'visual-content',
      labelEn: 'Open 04 · Article Visuals',
      labelTh: 'เปิดอ่าน 04 · Article Visuals',
      x: 130,
      y: 760,
      w: 780,
      h: 520,
    },
  ],
  s3Left: [
    {
      id: 'infographic',
      kind: 'project',
      slug: 'infographic',
      labelEn: 'Open 05 · Infographic',
      labelTh: 'เปิดอ่าน 05 · Infographic',
      x: 100,
      y: 180,
      w: 780,
      h: 520,
    },
    {
      id: '16-personalities',
      kind: 'project',
      slug: '16-personalities',
      labelEn: 'Open 06 · 16 Personalities Book Design',
      labelTh: 'เปิดอ่าน 06 · 16 Personalities Book Design',
      x: 100,
      y: 760,
      w: 780,
      h: 520,
    },
  ],
  s3Right: [
    {
      id: 'sybil-husky',
      kind: 'project',
      slug: 'sybil-husky',
      labelEn: 'Open 07 · Sybil Husky',
      labelTh: 'เปิดอ่าน 07 · Sybil Husky',
      x: 130,
      y: 230,
      w: 780,
      h: 540,
    },
  ],
  s6Left: [
    {
      id: 'link-linkedin',
      kind: 'link',
      href: contact.linkedin.href,
      labelEn: 'Open LinkedIn ↗',
      labelTh: 'เปิด LinkedIn ↗',
      x: 68,
      y: 1114,
      w: 860,
      h: 56,
    },
    {
      id: 'link-behance',
      kind: 'link',
      href: contact.behance.href,
      labelEn: 'Open Behance ↗',
      labelTh: 'เปิด Behance ↗',
      x: 68,
      y: 1182,
      w: 860,
      h: 56,
    },
    {
      id: 'link-github',
      kind: 'link',
      href: contact.github.href,
      labelEn: 'Open GitHub ↗',
      labelTh: 'เปิด GitHub ↗',
      x: 68,
      y: 1250,
      w: 860,
      h: 56,
    },
  ],
  s6Right: [
    {
      id: 'copy-email',
      kind: 'email',
      labelEn: 'Click to copy tutphong.mun@gmail.com',
      labelTh: 'คลิกเพื่อคัดลอก tutphong.mun@gmail.com',
      x: 92,
      y: 566,
      w: 760,
      h: 88,
    },
  ],
};

export interface PageRenderState {
  lang: 'en' | 'th';
  visited: ReadonlySet<string>;
  hoveredId: string | null;
  entrySlug: string | null;
  copiedEmail: boolean;
}

export interface InnerPageTextureStore {
  textures: Record<PageKey, THREE.CanvasTexture>;
  redrawPage(key: PageKey, state: PageRenderState): void;
  redrawAll(state: PageRenderState): void;
  dispose(): void;
}

const COVER_IMAGE_PATHS: Record<string, string> = {
  k2o: '/media/01-k2o-kv-800.webp',
  'startup-standup': '/media/02-standup-kv-800.webp',
  'thumbnails-posters': '/media/03-thumbs-netflix-snow-800.webp',
  'visual-content': '/media/04-content-tree-of-alpha-800.webp',
  infographic: '/media/05-info-ev-sales-800.webp',
  '16-personalities': '/media/06-16p-cover-banner-800.webp',
  'sybil-husky': '/media/07-sybil-mac-mockup-800.webp',
};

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

function drawPillBadge(ctx: CanvasRenderingContext2D, num: string, label: string, x = 64, y = 66) {
  ctx.save();
  ctx.fillStyle = '#14171f';
  ctx.beginPath();
  ctx.roundRect(x, y, 88, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#f8f4ec';
  ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`№ ${num}`, x + 44, y + 18);

  ctx.fillStyle = 'rgba(20, 23, 31, 0.72)';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 106, y + 18);
  ctx.restore();
}

function drawCircleStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  topText: string,
  midText: string,
  botText: string,
  rotDeg: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.84;

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(topText, 0, -28);
  ctx.font = '800 22px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(midText, 0, 2);
  ctx.font = '600 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(botText, 0, 32);
  ctx.restore();
}

function drawProjectCard(
  ctx: CanvasRenderingContext2D,
  slug: string,
  cx: number,
  cy: number,
  cw: number,
  ch: number,
  rotDeg: number,
  state: PageRenderState,
) {
  const proj = projects.find((p) => p.slug === slug);
  const no = proj?.no ?? '01';
  const title = proj?.title ?? slug;
  const subArr = state.lang === 'th' ? proj?.roleTh : proj?.role;
  const sub = Array.isArray(subArr) && subArr.length ? subArr[0] : '';
  const img = getCachedImg(COVER_IMAGE_PATHS[slug] ?? '');

  const isHovered = state.hoveredId === slug;
  const isVisited = state.visited.has(slug);
  const isEntry = state.entrySlug === slug;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);
  if (isHovered || isEntry) {
    ctx.scale(1.022, 1.022);
  }

  ctx.shadowColor = isHovered ? 'rgba(18, 36, 92, 0.36)' : 'rgba(12, 18, 28, 0.24)';
  ctx.shadowBlur = isHovered ? 32 : 24;
  ctx.shadowOffsetY = isHovered ? 14 : 10;
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 18);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  if (isHovered) {
    ctx.strokeStyle = '#354ce6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 18);
    ctx.stroke();
  }

  const imgH = ch * 0.68;
  const pad = 16;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-cw / 2 + pad, -ch / 2 + pad, cw - pad * 2, imgH, 10);
  ctx.clip();
  if (img) {
    const s = Math.max((cw - pad * 2) / img.width, imgH / img.height);
    const dw = img.width * s;
    const dh = img.height * s;
    ctx.drawImage(img, -dw / 2, -ch / 2 + pad + (imgH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#25314d';
    ctx.fillRect(-cw / 2 + pad, -ch / 2 + pad, cw - pad * 2, imgH);
  }
  ctx.restore();

  // Number pill
  ctx.fillStyle = 'rgba(18, 22, 32, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-cw / 2 + pad + 14, -ch / 2 + pad + 14, 52, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 18px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(no, -cw / 2 + pad + 40, -ch / 2 + pad + 30);

  // VISITED ✓ Emerald Corner Stamp
  if (isVisited) {
    ctx.save();
    ctx.translate(cw / 2 - pad - 88, -ch / 2 + pad + 32);
    ctx.rotate((4 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(244, 253, 248, 0.94)';
    ctx.strokeStyle = '#1f7a53';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-64, -18, 128, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f7a53';
    ctx.font = '800 16px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VISITED ✓', 0, 1);
    ctx.restore();
  }

  // Title, Subtitle & Open Arrow
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#151820';
  ctx.font = '800 30px "Space Grotesk", sans-serif';
  ctx.fillText(title, -cw / 2 + pad + 6, -ch / 2 + pad + imgH + 44);
  ctx.fillStyle = 'rgba(21, 24, 32, 0.7)';
  ctx.font =
    state.lang === 'th'
      ? '400 20px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
      : '400 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(sub, -cw / 2 + pad + 6, -ch / 2 + pad + imgH + 78, cw - pad * 2 - 70);

  // Action arrow bottom-right
  ctx.fillStyle = isHovered ? '#354ce6' : '#d64545';
  ctx.font = '800 30px "Space Grotesk", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('↗', cw / 2 - pad - 8, -ch / 2 + pad + imgH + 56);

  // Pre-curtain ENTRY · CLEARED Stamp slam
  if (isEntry) {
    ctx.save();
    ctx.rotate((-10 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(255, 248, 246, 0.94)';
    ctx.strokeStyle = '#d63b3b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-180, -52, 360, 104, 14);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.roundRect(-168, -40, 336, 80, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d63b3b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 34px "Space Grotesk", sans-serif';
    ctx.fillText('ENTRY · CLEARED', 0, -4);
    ctx.font = '700 15px ui-monospace, monospace';
    ctx.fillText(`CASE STUDY ${no}`, 0, 24);
    ctx.restore();
  }

  ctx.restore();
}

function drawVisa(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  org: string,
  role: string,
  period: string,
  summary: string,
  color: string,
  rotDeg: number,
  isTh: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-290, -108, 580, 216, 18);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.roundRect(-274, -92, 548, 184, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 20px ui-monospace, monospace';
  ctx.fillText(period, 0, -48);
  ctx.font = '900 40px "Space Grotesk", sans-serif';
  ctx.fillText(org, 0, 8);
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(role, 0, 56);
  ctx.restore();

  // Concise bilingual summary directly under visa stamp
  ctx.save();
  ctx.fillStyle = 'rgba(24, 28, 36, 0.78)';
  ctx.font = isTh
    ? '400 20px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
    : '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  wrapText(ctx, summary, x - 290, y + 144, 590, 30, 3);
  ctx.restore();
}

export async function createInnerPageTextureStore(
  initialState: PageRenderState,
  maxAniso = 8,
): Promise<InnerPageTextureStore> {
  await Promise.all([
    loadImage('/media/passport/paper-grain.webp'),
    loadImage('/media/passport/profile-halftone.webp'),
    ...Object.values(COVER_IMAGE_PATHS).map((src) => loadImage(src)),
  ]);

  const mrz = generatePassportMrz();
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
    const isTh = state.lang === 'th';

    switch (key) {
      case 's1Left': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'left');
        drawPillBadge(ctx, '01', isTh ? 'ประวัติ' : 'PROFILE');

        ctx.fillStyle = '#f66a6b';
        ctx.fillRect(86, 206, 488, 578);
        if (halftone) {
          ctx.drawImage(halftone, 68, 188, 488, 578);
        } else {
          ctx.fillStyle = '#354ce6';
          ctx.fillRect(68, 188, 488, 578);
        }

        const drawStat = (y: number, label: string, val: string, accent = '#181c24') => {
          ctx.fillStyle = 'rgba(24,28,36,0.55)';
          ctx.font = '600 18px ui-monospace, monospace';
          ctx.fillText(label, 610, y);
          ctx.fillStyle = accent;
          ctx.font = '800 50px "Space Grotesk", system-ui, sans-serif';
          ctx.fillText(val, 610, y + 54);
          ctx.fillStyle = 'rgba(24,28,36,0.12)';
          ctx.fillRect(610, y + 76, 300, 2);
        };
        drawStat(244, isTh ? 'ประสบการณ์' : 'EXPERIENCE', '4+ YRS', '#354ce6');
        drawStat(388, isTh ? 'โปรเจกต์' : 'CASE STUDIES', '07', '#181c24');
        drawStat(532, isTh ? 'ฐานที่ตั้ง' : 'BASE', 'BKK, TH', '#181c24');

        ctx.font = '900 54px "Space Grotesk", system-ui, sans-serif';
        ctx.fillStyle = '#f66a6b';
        ctx.fillText('TUTPHONG MUNGKALAKUL', 73, 935);
        ctx.fillStyle = '#354ce6';
        ctx.fillText('TUTPHONG MUNGKALAKUL', 68, 930);

        ctx.fillStyle = '#e7e0d2';
        ctx.beginPath();
        ctx.roundRect(64, H - 220, W - 148, 128, 12);
        ctx.fill();
        ctx.fillStyle = '#23262e';
        ctx.font = '600 24px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(mrz.line1, 88, H - 166);
        ctx.fillText(mrz.line2, 88, H - 126);
        break;
      }

      case 's1Right': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'right');
        ctx.fillStyle = '#151820';
        ctx.font = '900 62px "Space Grotesk", system-ui, sans-serif';
        ctx.fillText(isTh ? 'ดีไซเนอร์, ลงตราประทับ' : 'DESIGNER, STAMPED', 84, 152);

        const paragraphs = isTh ? profile.aboutTh : profile.about;
        ctx.font = isTh
          ? '600 27px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
          : '600 26px Georgia, serif';
        let yCursor = wrapText(ctx, paragraphs[0] ?? '', 84, 214, W - 180, 40, 2);

        ctx.fillStyle = 'rgba(21,24,32,0.8)';
        ctx.font = isTh
          ? '400 23px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
          : '400 23px "Plus Jakarta Sans", system-ui, sans-serif';
        wrapText(ctx, paragraphs[1] ?? '', 84, yCursor + 20, W - 180, 36, 7);

        drawCircleStamp(ctx, 220, 740, 102, '#354ce6', 'ROLE · 01', 'GRAPHIC', 'BANGKOK', -8);
        drawCircleStamp(ctx, 494, 750, 102, '#e24c4b', 'ROLE · 02', 'VISUAL', '2026', 6);
        drawCircleStamp(ctx, 760, 736, 102, '#2a7b53', 'ORIGIN', 'BKK · TH', 'CLEARED', -5);

        ctx.save();
        ctx.translate(720, 1140);
        ctx.rotate((-11 * Math.PI) / 180);
        ctx.shadowColor = 'rgba(12, 18, 28, 0.25)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-190, -110, 380, 220, 22);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#df4547';
        ctx.beginPath();
        ctx.roundRect(-176, -96, 352, 76, [14, 14, 0, 0]);
        ctx.fill();
        ctx.fillRect(-176, 84, 352, 16);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = '800 34px "Space Grotesk", sans-serif';
        ctx.fillText('HELLO', 0, -56);
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('my name is', 0, -30);
        ctx.fillStyle = '#14171f';
        ctx.font = '900 44px "Space Grotesk", sans-serif';
        ctx.fillText('TUTPHONG', 0, 38);
        ctx.restore();
        break;
      }

      case 's2Left': {
        drawPaperBase(ctx, W, H, '#e85a53', grain, 'left');
        drawPillBadge(ctx, '02', isTh ? 'ผลงานคัดสรร I' : 'SELECTED WORK I');
        drawProjectCard(ctx, 'k2o', 490, 440, 780, 520, -1.6, state);
        drawProjectCard(ctx, 'startup-standup', 490, 1020, 780, 520, 1.4, state);
        break;
      }

      case 's2Right': {
        drawPaperBase(ctx, W, H, '#e85a53', grain, 'right');
        drawProjectCard(ctx, 'thumbnails-posters', 520, 440, 780, 520, 1.5, state);
        drawProjectCard(ctx, 'visual-content', 520, 1020, 780, 520, -1.3, state);
        break;
      }

      case 's3Left': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'left');
        drawPillBadge(ctx, '03', isTh ? 'ผลงานคัดสรร II' : 'SELECTED WORK II');
        drawProjectCard(ctx, 'infographic', 490, 440, 780, 520, -1.2, state);
        drawProjectCard(ctx, '16-personalities', 490, 1020, 780, 520, 1.2, state);
        break;
      }

      case 's3Right': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'right');
        drawProjectCard(ctx, 'sybil-husky', 520, 500, 780, 540, -1.1, state);
        ctx.fillStyle = '#151820';
        ctx.font = '800 54px "Space Grotesk", sans-serif';
        ctx.fillText('7 WORKS SHIPPED.', 120, 960);
        ctx.fillStyle = 'rgba(21,24,32,0.78)';
        ctx.font = isTh
          ? '500 27px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
          : '400 28px Georgia, serif';
        ctx.fillText(
          isTh ? 'คลิกการ์ดโปรเจกต์เพื่อเปิดอ่าน' : 'Click any card to open its full',
          120,
          1022,
        );
        ctx.fillText(
          isTh ? 'Case Study เต็มรูปแบบ ↗' : 'interactive Case Study ↗',
          120,
          1066,
        );
        break;
      }

      case 's4Left': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'left');
        drawPillBadge(ctx, '04', isTh ? 'ประสบการณ์' : 'EXPERIENCE');
        const j0 = experience[0];
        const j1 = experience[1];
        if (j0) {
          drawVisa(
            ctx,
            480,
            380,
            j0.company.toUpperCase(),
            j0.title,
            j0.period.toUpperCase(),
            isTh ? j0.summaryTh : j0.summary,
            '#d63e42',
            -3.5,
            isTh,
          );
        }
        if (j1) {
          drawVisa(
            ctx,
            490,
            900,
            j1.company.toUpperCase(),
            j1.title,
            j1.period.toUpperCase(),
            isTh ? j1.summaryTh : j1.summary,
            '#2a4ab8',
            3,
            isTh,
          );
        }
        break;
      }

      case 's4Right': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'right');
        const j2 = experience[2];
        const j3 = experience[3];
        if (j2) {
          drawVisa(
            ctx,
            510,
            350,
            j2.company.toUpperCase(),
            j2.title,
            j2.period.toUpperCase(),
            isTh ? j2.summaryTh : j2.summary,
            '#b87414',
            2.6,
            isTh,
          );
        }
        if (j3) {
          drawVisa(
            ctx,
            500,
            790,
            'ENTER TO START',
            j3.title,
            j3.period.toUpperCase(),
            isTh ? j3.summaryTh : j3.summary,
            '#1f7a53',
            -3,
            isTh,
          );
        }
        ctx.fillStyle = '#181c24';
        ctx.font = '700 20px ui-monospace, monospace';
        ctx.fillText(isTh ? 'การศึกษา' : 'EDUCATION', 110, 1140);
        education.forEach((ed, idx) => {
          const y = 1188 + idx * 46;
          ctx.fillStyle = idx === 0 ? '#181c24' : 'rgba(24,28,36,0.74)';
          ctx.font = idx === 0 ? '700 25px "Space Grotesk", sans-serif' : '400 21px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(`${ed.school} · ${ed.program} (${ed.period})`, 110, y, W - 190);
        });
        break;
      }

      case 's5Left': {
        drawPaperBase(ctx, W, H, '#f2c94c', grain, 'left');
        drawPillBadge(ctx, '05', isTh ? 'ทักษะและเครื่องมือ' : 'SKILLS · CRAFT');
        ctx.fillStyle = '#151820';
        ctx.font = '900 132px "Space Grotesk", sans-serif';
        ctx.fillText('4+ YRS', 68, 420);
        ctx.font = isTh
          ? '500 30px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
          : '400 34px Georgia, serif';
        ctx.fillText(
          isTh ? 'ออกแบบระบบภาพลักษณ์ แคมเปญเทศกาล' : 'crafting visual systems, festival',
          68,
          490,
        );
        ctx.fillText(
          isTh ? 'โมชันกราฟิก และหน้าเว็บ UI' : 'campaigns, motion & web UI.',
          68,
          536,
        );

        skills.forEach((sk, i) => {
          const y = 760 + i * 74;
          ctx.fillStyle = 'rgba(21,24,32,0.16)';
          ctx.fillRect(68, y - 38, W - 168, 2);
          ctx.fillStyle = 'rgba(21,24,32,0.52)';
          ctx.font = '600 22px ui-monospace, monospace';
          ctx.fillText(`0${i + 1}`, 68, y);
          ctx.fillStyle = '#151820';
          ctx.font = '700 30px "Space Grotesk", sans-serif';
          ctx.fillText(sk, 126, y);
        });
        break;
      }

      case 's5Right': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'right');
        ctx.fillStyle = '#151820';
        ctx.font = isTh
          ? '700 44px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
          : '700 48px Georgia, serif';
        ctx.fillText(isTh ? 'เครื่องมือและตราแสตมป์' : 'Design tools & stamps.', 92, 148);
        const stampDefs = [
          ['Ps', 'PHOTOSHOP', '#203b80'],
          ['Ai', 'ILLUSTRATOR', '#b64a1c'],
          ['Ae', 'AFTER EFFECTS', '#392678'],
          ['Pr', 'PREMIERE PRO', '#61256b'],
          ['Lr', 'LIGHTROOM', '#1d5a82'],
          ['Id', 'INDESIGN', '#9e2452'],
          ['Bl', 'BLENDER', '#c4581e'],
          ['Fg', 'FIGMA', '#1f6f54'],
          ['Pc', 'PROCREATE', '#222645'],
        ];
        stampDefs.forEach(([abbr, name, bg], idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const sx = 104 + col * 268;
          const sy = 260 + row * 336;
          ctx.save();
          ctx.translate(sx + 112, sy + 136);
          ctx.rotate((((idx % 2 === 0 ? -1 : 1) * 1.4) * Math.PI) / 180);
          ctx.fillStyle = '#fffdf8';
          ctx.fillRect(-118, -142, 236, 284);
          ctx.fillStyle = bg;
          ctx.fillRect(-104, -128, 208, 256);
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.font = '800 58px "Space Grotesk", sans-serif';
          ctx.fillText(abbr, 0, 12);
          ctx.font = '600 17px ui-monospace, monospace';
          ctx.fillText(name, 0, 96);
          ctx.restore();
        });
        break;
      }

      case 's6Left': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'left');
        drawPillBadge(ctx, '06', isTh ? 'สรุป & ติดต่อ' : 'EXIT 2026');
        ctx.fillStyle = '#151820';
        ctx.font = isTh
          ? '700 50px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
          : '400 58px Georgia, serif';
        ctx.fillText(isTh ? 'สรุปผลงาน' : 'By the', 68, 224);
        ctx.fillText(isTh ? 'ที่ผ่านมา' : 'numbers.', 68, 290);

        const metrics: Array<[string, string, string]> = [
          ['07', isTh ? 'โปรเจกต์' : 'case studies', '#e25b63'],
          ['4+', isTh ? 'ปีประสบการณ์' : 'years exp', '#e8be42'],
          ['09', isTh ? 'เครื่องมือหลัก' : 'core tools', '#6bcfa7'],
        ];
        metrics.forEach(([val, pill, col], i) => {
          const y = 520 + i * 170;
          ctx.fillStyle = 'rgba(21,24,32,0.14)';
          ctx.fillRect(68, y - 92, W - 168, 2);
          ctx.fillStyle = '#151820';
          ctx.font = '300 96px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(val, 68, y);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(W - 320, y - 54, 210, 52, 26);
          ctx.fill();
          ctx.fillStyle = '#151820';
          ctx.textAlign = 'center';
          ctx.font = isTh
            ? '700 20px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif'
            : '700 22px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(pill, W - 215, y - 20);
          ctx.textAlign = 'left';
        });

        // Interactive Social Links at bottom (y: 1114, 1182, 1250)
        const links: Array<[string, string, string, number]> = [
          ['link-linkedin', 'LINKEDIN', `${contact.linkedin.label} ↗`, 1146],
          ['link-behance', 'BEHANCE', `${contact.behance.label} ↗`, 1214],
          ['link-github', 'GITHUB', `${contact.github.label} ↗`, 1282],
        ];
        links.forEach(([id, label, val, y]) => {
          const active = state.hoveredId === id;
          if (active) {
            ctx.fillStyle = 'rgba(53, 76, 230, 0.1)';
            ctx.beginPath();
            ctx.roundRect(68, y - 32, 860, 52, 10);
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(21,24,32,0.12)';
          ctx.fillRect(68, y - 32, 860, 1.5);
          ctx.fillStyle = 'rgba(21,24,32,0.56)';
          ctx.font = '700 18px ui-monospace, monospace';
          ctx.textAlign = 'left';
          ctx.fillText(label, 84, y);
          ctx.fillStyle = active ? '#2539b8' : '#354ce6';
          ctx.font = '700 22px "Space Grotesk", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(val, 910, y);
        });
        ctx.textAlign = 'left';
        break;
      }

      case 's6Right': {
        drawPaperBase(ctx, W, H, '#f4f0e8', grain, 'right');
        ctx.fillStyle = '#d94853';
        ctx.font = '900 84px "Space Grotesk", sans-serif';
        ctx.fillText("LET'S WORK", 92, 200);
        ctx.fillText('IN 2026?', 92, 286);

        ctx.fillStyle = 'rgba(21,24,32,0.55)';
        ctx.font = '600 18px ui-monospace, monospace';
        ctx.fillText(isTh ? 'อีเมลติดต่อ · คลิกเพื่อคัดลอก' : 'DIRECT EMAIL · CLICK TO COPY', 92, 540);

        const emailHovered = state.hoveredId === 'copy-email';
        ctx.fillStyle = state.copiedEmail
          ? '#edf9f2'
          : emailHovered
            ? '#ffffff'
            : 'rgba(255, 255, 255, 0.55)';
        ctx.strokeStyle = state.copiedEmail
          ? '#1f7a53'
          : emailHovered
            ? '#354ce6'
            : '#181c24';
        ctx.lineWidth = emailHovered || state.copiedEmail ? 4 : 3;
        ctx.beginPath();
        ctx.roundRect(92, 566, 760, 88, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#181c24';
        ctx.font = '600 28px ui-monospace, monospace';
        ctx.fillText(contact.email, 122, 620);

        // Copy / Copied ✓ pill inside right end of email box
        ctx.fillStyle = state.copiedEmail ? '#1f7a53' : emailHovered ? '#354ce6' : '#181c24';
        ctx.beginPath();
        ctx.roundRect(692, 586, 140, 48, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = '700 20px "Space Grotesk", sans-serif';
        ctx.fillText(
          state.copiedEmail ? 'Copied ✓' : isTh ? 'คัดลอก' : 'Copy',
          762,
          618,
        );
        ctx.textAlign = 'left';

        drawVisa(
          ctx,
          330,
          1140,
          'OPEN FOR WORK',
          'VISUAL · GRAPHIC · UI · CLEARED',
          'TUTPHONG · BKK',
          '',
          '#1a1d24',
          -5,
          isTh,
        );

        ctx.save();
        ctx.translate(740, 1136);
        const sealG = ctx.createRadialGradient(-28, -28, 12, 0, 0, 116);
        sealG.addColorStop(0, '#fff2b0');
        sealG.addColorStop(0.45, '#d9ab3f');
        sealG.addColorStop(0.85, '#9d721c');
        sealG.addColorStop(1, '#e8c45e');
        ctx.fillStyle = sealG;
        ctx.beginPath();
        const teeth = 36;
        for (let i = 0; i < teeth * 2; i++) {
          const a = (i * Math.PI) / teeth;
          const rad = i % 2 === 0 ? 114 : 104;
          const x = Math.cos(a) * rad;
          const y = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(72, 48, 8, 0.5)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#3b2604';
        ctx.textAlign = 'center';
        ctx.font = '700 18px ui-monospace, monospace';
        ctx.fillText('RENEWED', 0, -24);
        ctx.font = '900 44px "Space Grotesk", sans-serif';
        ctx.fillText('2026', 0, 22);
        ctx.restore();
        break;
      }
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
