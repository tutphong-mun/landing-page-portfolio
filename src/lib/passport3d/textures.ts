/**
 * Procedural PBR & Stateful Bilingual Editorial Canvas Texture Generators
 * for Web Portfolio 3.0 (3D WebGPU/WebGL2).
 *
 * Strictly imports all Three.js symbols from 'three/webgpu'.
 */
import * as THREE from 'three/webgpu';
import {
  DOTTED_T, getCoverTheme, PASSPORT_COVER_THEMES, type CoverColorId, type CoverThemeSpec,
} from './passport-state';
export { getCoverTheme, PASSPORT_COVER_THEMES, type CoverColorId, type CoverThemeSpec };
import { CONTACT_REGIONS, drawInnerPage, STOCK, type InnerPage } from './inner-pages';
import { drawWorkPage, imagePath, notes, WORK_IMAGES, layoutWorkPages } from './work-pages';

import type { CoverMaterial } from '../../data/cover-samples';
import { ageSurface, paintGrain, samples } from './cover-material';
import { fastener, seal, spineBands, tooling } from './cover-detail';
import { ART_W, type BookSize } from './book-size';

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
) {
  const [canvas, ctx] = makeCanvas(2048, 1280);
  const grain = await loadImage('/media/passport/mat-grain-overlay.webp');
  paintCuttingMat(ctx, darkMode, grain);
  const texture = toTexture(canvas, true, maxAniso);
  return {
    texture,
    setDarkMode(next: boolean) {
      if (darkMode === next) return;
      darkMode = next;
      paintCuttingMat(ctx, darkMode, grain);
      texture.needsUpdate = true;
    },
  };
}

function paintCuttingMat(ctx: CanvasRenderingContext2D, darkMode: boolean, grain: HTMLImageElement | null) {
  const { width: W, height: H } = ctx.canvas;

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
}

/* ── 2. PBR cover maps ── */
export interface CoverPbrTextures {
  frontMap: THREE.CanvasTexture;
  frontBump: THREE.CanvasTexture;
  frontMetalness: THREE.CanvasTexture;
  frontRoughness: THREE.CanvasTexture;
  backMap: THREE.CanvasTexture;
  backBump: THREE.CanvasTexture;
  spineMap: THREE.CanvasTexture;
  spineBump: THREE.CanvasTexture;
  rimMap: THREE.CanvasTexture;
  setColor: (colorId: CoverColorId, material?: CoverMaterial) => CoverThemeSpec;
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
  const rows = DOTTED_T;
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
  size: BookSize,
  initialColor: CoverColorId = PASSPORT_COVER_THEMES[0].id,
  maxAniso = 8,
  material: CoverMaterial = 'passport',
): Promise<CoverPbrTextures> {
  const { w: W, h: H, scale } = size.cover;
  // Rasterize the same typeface into every PBR channel, including on a cold load.
  const titleFont = '700 92px "Space Grotesk", system-ui, sans-serif';
  const [leatherImg] = await Promise.all([
    loadImage('/media/passport/leather-cobalt.webp'),
    document.fonts.load(titleFont, 'DESIGNER PASSPORT').catch(() => []),
  ]);

  const [grainC, grainCtx] = makeCanvas(W, H);
  const drawGrain = () => {
    if (material === 'industrial') return paintGrain(grainCtx, material);
    if (material === 'thai-codex') return ageSurface(grainCtx, material);
    if (material === 'linen') {
      paintGrain(grainCtx, material);
      return ageSurface(grainCtx, material);
    }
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
    if (material === 'grimoire') ageSurface(grainCtx, material);
  };

  const [fMapC, fMap] = makeCanvas(W, H);
  const [bMapC, bMap] = makeCanvas(W, H);
  const [spMapC, spMap] = makeCanvas(256, 1024);

  const [rimC, rim] = makeCanvas(1024, 64);
  type CoverContext = CanvasRenderingContext2D;
  const grooveX = 62 * scale;
  const backMark = 286 * scale;
  const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

  // One die keeps the silver/gold ink, height, metalness and polish in register.
  const stamp = (ctx: CoverContext, fill: string | CanvasGradient, dy = 0) => {
    ctx.save();
    ctx.translate(0, dy);
    ctx.scale(scale, scale);
    const artW = W / scale;
    const artH = H / scale;
    ctx.fillStyle = fill;
    ctx.font = `600 24px ${mono}`;
    ctx.textAlign = 'left';
    const framed = material === 'grimoire' || material === 'thai-codex';
    ctx.fillText('TUTPHONG', framed ? 162 : 102, framed ? 121 : 101);
    ctx.textAlign = 'right';
    ctx.fillText('2026', artW - (framed ? 110 : 70), framed ? 121 : 101);
    ctx.textAlign = 'center';
    ctx.font = titleFont;
    ctx.fillText('DESIGNER', artW * 0.525, 302);
    ctx.fillText('PASSPORT', artW * 0.525, 390);
    drawDottedT(ctx, artW * 0.525, artH * 0.57, 394, fill);
    ctx.font = `600 26px ${mono}`;
    ctx.fillText('TUTPHONG MUNGKALAKUL', artW * 0.525, artH - 113);
    ctx.restore();
  };

  const board = (ctx: CoverContext, theme: CoverThemeSpec, back = false) => {
    const base = ctx.createLinearGradient(0, 0, W * 0.8, H);
    const colors = material === 'passport'
      ? [theme.leatherTop, theme.leatherMid, theme.leatherDeep]
      : samples[material].base;
    base.addColorStop(0, colors[0]);
    base.addColorStop(0.52, colors[1]);
    base.addColorStop(1, colors[2]);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = material === 'thai-codex' ? 'multiply' : 'overlay';
    ctx.globalAlpha = material === 'thai-codex' ? 0.36 : material === 'linen' ? 0.82 : 0.72;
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

    if (material === 'industrial') {
      const postX = back ? W - 29 * scale : 29 * scale;
      for (const y of [0.08, 0.16, 0.84, 0.92]) fastener(ctx, postX, H * y, 13 * scale);
    }

    // Rolled leather lip and a recessed line of thread just inside it.
    ctx.save();
    const contour = (pad: number) => {
      const r = Math.max(0, size.cornerRadius * W / size.coverW - pad);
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
    if (material === 'grimoire') {
      // Burnished corners and fine nicks along the exposed leather edge.
      for (const pad of [10, 16, 25, 36]) {
        contour(pad);
        ctx.lineWidth = pad * 0.7;
        ctx.strokeStyle = 'rgba(30,5,9,.19)';
        ctx.stroke();
      }
      contour(7);
      ctx.lineWidth = 5;
      ctx.setLineDash([4, 7, 1, 3, 17, 6, 3, 25]);
      ctx.strokeStyle = 'rgba(231,159,92,.55)';
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (material === 'industrial' || material === 'linen') {
      // A turned cloth edge or machined bevel, without leather stitching.
      contour(material === 'linen' ? 18 : 10);
      ctx.strokeStyle = material === 'linen' ? 'rgba(7,24,66,0.42)' : 'rgba(55,60,68,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (material === 'linen') {
        contour(19);
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = 'rgba(232,230,199,.52)';
        ctx.stroke();
      } else {
        contour(13);
        ctx.strokeStyle = 'rgba(255,255,255,.8)';
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (material === 'thai-codex') {
      ctx.restore();
      return;
    }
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

  const printFoil = (theme: CoverThemeSpec) => {
    const foil = fMap.createLinearGradient(W * 0.1, H * 0.08, W * 0.9, H * 0.92);
    // Break up the long reflection across the type and the dotted mark.
    const [cool, white, mid, light, shade] = material === 'grimoire'
      ? ['#c3884e', '#ffe9ad', '#dfa55b', '#ffe6a5', '#d19547']
      : theme.foilStops;
    foil.addColorStop(0, cool);
    foil.addColorStop(0.21, white);
    foil.addColorStop(0.31, mid);
    foil.addColorStop(0.46, light);
    foil.addColorStop(0.56, shade);
    foil.addColorStop(0.68, white);
    foil.addColorStop(1, mid);
    stamp(fMap, material === 'grimoire' ? samples.grimoire.recess : theme.debossDark, -3);
    stamp(fMap, 'rgba(255,255,255,0.32)', 2);
    stamp(fMap, foil);
    tooling(fMap, material, scale, foil);
  };

  const paintCoverMaps = (theme: CoverThemeSpec) => {
    const sample = material === 'passport' ? undefined : samples[material];
    board(fMap, theme);
    if (!sample || material === 'grimoire') {
      printFoil(theme);
    } else {
      if (material === 'industrial') {
        stamp(fMap, '#f2f6fc', 3);
        stamp(fMap, '#676d76', -2);
      }
      stamp(fMap, sample.ink);
      if (material === 'thai-codex') {
        tooling(fMap, material, scale, '#af7727');
        seal(fMap, scale);
      }
      // The screen print picks up the weave, and the engraving follows the grain.
      fMap.save();
      fMap.globalCompositeOperation = 'soft-light';
      fMap.globalAlpha = 0.36;
      fMap.drawImage(grainC, 0, 0);
      fMap.restore();
    }
    board(bMap, theme, true);
    tooling(bMap, material, scale, material === 'grimoire' ? '#bb843e' : '#ae782c', true);
    const bx = W * 0.475;
    const by = H * 0.5;
    const recess = sample?.recess ?? theme.debossDark;
    if (material === 'linen' || material === 'thai-codex') {
      drawDottedT(bMap, bx, by, backMark, recess);
      if (material === 'thai-codex') seal(bMap, scale);
    } else {
      drawDottedT(bMap, bx, by + 4, backMark, 'rgba(255,255,255,0.27)');
      drawDottedT(bMap, bx, by - 3, backMark, recess);
      drawDottedT(bMap, bx, by, backMark, material === 'grimoire' ? '#a76b38' : recess);
    }
    bMap.fillStyle = sample?.ink ?? theme.backTextRgba;
    bMap.textAlign = 'center';
    bMap.font = `600 ${22 * scale}px ${mono}`;
    bMap.fillText('TUTPHONG  ·  DESIGNER PASSPORT', bx, H - 108 * scale);

    spMap.fillStyle = sample?.spine ?? theme.spineBase;
    spMap.fillRect(0, 0, 256, 1024);
    spMap.save();
    spMap.globalCompositeOperation = 'overlay';
    spMap.globalAlpha = 0.72;
    spMap.drawImage(grainC, 0, 0, 256, H, 0, 0, 256, 1024);
    spMap.restore();
    spineBands(spMap, material, false);

    // Neutral values multiply the rim tint. The highlight runs around the
    // entire bevel and the darker return faces the endpaper.
    rim.fillStyle = '#dadada';
    rim.fillRect(0, 0, rimC.width, rimC.height);
    rim.save();
    rim.globalCompositeOperation = 'overlay';
    rim.drawImage(grainC, 0, 0, W, 64, 0, 0, rimC.width, 64);
    rim.restore();
    const bevel = rim.createLinearGradient(0, 0, 0, 64);
    bevel.addColorStop(0, '#575757');
    bevel.addColorStop(0.17, '#11111155');
    bevel.addColorStop(0.73, 'transparent');
    bevel.addColorStop(0.89, 'white');
    bevel.addColorStop(1, '#919191');
    rim.fillStyle = bevel;
    rim.fillRect(0, 0, rimC.width, 64);
  };
  // The height and finish maps only change when switching materials.
  const boardHeight = (ctx: CoverContext, x: number) => {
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
  const [bBumpC, bBump] = makeCanvas(W, H);
  const [fMetC, fMet] = makeCanvas(W, H);
  const [fRghC, fRgh] = makeCanvas(W, H);
  const [spBumpC, spBump] = makeCanvas(256, 1024);
  const paintFinish = () => {
    drawGrain();
    boardHeight(fBump, grooveX);
    boardHeight(bBump, W - grooveX);
    if (material !== 'linen' && material !== 'thai-codex') {
      stamp(fBump, '#303030');
      drawDottedT(bBump, W * 0.475, H * 0.5, backMark, '#141414');
    }
    tooling(fBump, material, scale, '#383838');
    tooling(bBump, material, scale, '#383838', true);
    spBump.drawImage(grainC, 0, 0, 256, H, 0, 0, 256, 1024);
    spineBands(spBump, material, true);

    const metal = material === 'industrial';
    fMet.fillStyle = metal ? '#fff' : '#000';
    fMet.fillRect(0, 0, W, H);
    const foil = material === 'passport' || material === 'grimoire';
    if (foil || metal) stamp(fMet, metal ? '#151515' : '#fff');
    tooling(fMet, material, scale, '#fff');

    fRgh.fillStyle = metal ? '#8c8c8c' : '#d4d4d4';
    fRgh.fillRect(0, 0, W, H);
    fRgh.globalAlpha = metal ? 0.52 : 0.24;
    fRgh.drawImage(grainC, 0, 0);
    fRgh.globalAlpha = 1;
    stamp(fRgh, foil ? '#515151' : '#ededed');
    tooling(fRgh, material, scale, '#525252');
  };
  paintFinish();
  paintCoverMaps(getCoverTheme(initialColor));

  const frontMap = toTexture(fMapC, true, maxAniso);
  const backMap = toTexture(bMapC, true, maxAniso);
  const spineMap = toTexture(spMapC, true, maxAniso);

  const maps: CoverPbrTextures = {
    frontMap,
    frontBump: toTexture(fBumpC, false, maxAniso),
    frontMetalness: toTexture(fMetC, false, maxAniso),
    frontRoughness: toTexture(fRghC, false, maxAniso),
    backMap,
    backBump: toTexture(bBumpC, false, maxAniso),
    spineMap,
    spineBump: toTexture(spBumpC, false, maxAniso),
    rimMap: toTexture(rimC, true, maxAniso),
    setColor(colorId, nextMaterial = 'passport') {
      if (material !== nextMaterial) {
        material = nextMaterial;
        paintFinish();
        for (const map of [maps.frontBump, maps.backBump, maps.spineBump, maps.frontMetalness, maps.frontRoughness]) {
          map.needsUpdate = true;
        }
      }
      const nextTheme = getCoverTheme(colorId);
      paintCoverMaps(nextTheme);
      frontMap.needsUpdate = true;
      backMap.needsUpdate = true;
      spineMap.needsUpdate = true;
      maps.rimMap.needsUpdate = true;
      return nextTheme;
    },
  };
  return maps;
}

/* ── 3. Page Alpha Map (Sharp Spine edge, Rounded Fore-Edge) ── */
export function createPageAlphaMap(size: BookSize, side: 'right' | 'left'): THREE.CanvasTexture {
  const W = Math.round(size.page.w / 2);
  const H = Math.round(size.page.h / 2);
  const radius = size.cornerRadius * W / size.width;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  const radii: [number, number, number, number] =
    side === 'right' ? [0, radius, radius, 0] : [radius, 0, 0, radius];
  ctx.roundRect(0, 0, W, H, radii);
  ctx.fill();
  return toTexture(c, false, 4);
}

/* ── 4. Hitbox Contracts & Stateful Bilingual Inner Page Texture Store ── */
import { book } from '../../data/passport-book';
import type { PageKey } from './book-model';
export type { PageKey };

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

export interface PageRenderState {
  lang: 'en' | 'th';
  visited: ReadonlySet<string>;
  hoveredId: string | null;
  entrySlug: string | null;
  copiedEmail: boolean;
  copyFailed?: boolean;
}

export interface InnerPageTextureStore {
  regions: Partial<Record<PageKey, readonly HitRegion[]>>;
  bind(key: PageKey, material: THREE.MeshStandardMaterial): void;
  paint(first: number, last: number): void;
  prepareOne(): boolean;
  invalidate(key?: PageKey): void;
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
  size: BookSize,
  renderer: THREE.WebGPURenderer,
  state: PageRenderState,
  maxAniso = 8,
): Promise<InnerPageTextureStore> {
  await Promise.all([
    loadImage('/media/passport/paper-grain.webp'),
    loadImage('/media/passport/profile-halftone.webp'),
    ...[500, 600, 700].flatMap(weight => [
      document.fonts.load(weight + ' 36px "Space Grotesk"', 'Passport').catch(() => []),
      document.fonts.load(weight + ' 36px "IBM Plex Sans Thai"', 'ปั้น').catch(() => []),
    ]),
    ...WORK_IMAGES.map(loadImage),
  ]);

  const { w, h, scale, x, y } = size.page;
  const workPages = layoutWorkPages(x / scale);

  const keys = book.keys;

  // All occluded sheets share a small paper-colored map. Keep the shader
  // configuration stable when a print moves into or out of view.
  const [paper, paperCtx] = makeCanvas(2, 2);
  paperCtx.fillStyle = '#fff9ee';
  paperCtx.fillRect(0, 0, 2, 2);
  const blank = toTexture(paper, true, maxAniso);
  const materials = new Map<PageKey, THREE.MeshStandardMaterial>();

  // Reuse one raster surface. Each print has its own GPU texture. Commit
  // the canvas with initTexture before the next face overwrites its pixels.
  const [canvas, ctx] = makeCanvas(w, h);
  const prints = new Map<PageKey, THREE.CanvasTexture>();
  const dirty = new Set(keys);

  function drawPage(key: PageKey) {
    if (!dirty.delete(key)) return;
    ctx.save();
    const grain = getCachedImg('/media/passport/paper-grain.webp');
    const halftone = getCachedImg('/media/passport/profile-halftone.webp');

    const left = key.endsWith('Left');
    const side = left ? 'left' : 'right';
    const note = notes.get(key);
    const group = workPages[key];
    const mint = book.byKey.get(key)!.theme === 'mint';
    const stock = note ? '#fff6e3' : group ? (mint ? (left ? '#eff3db' : '#b4e2cf') : '#e43639')
      : STOCK[key as InnerPage];
    drawPaperBase(ctx, w, h, stock, grain, side);
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (note) {
      const image = getCachedImg(imagePath(note.image));
      const lang = state.lang === 'th' ? 1 : 0;
      ctx.fillStyle = '#173353';
      ctx.font = '700 62px "Space Grotesk", "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(note.title[lang], 92, 142, ART_W - 184);
      ctx.strokeStyle = '#17335344';
      ctx.lineWidth = 2;
      for (let y = 195; y <= 1350; y += 62) {
        ctx.beginPath();
        ctx.moveTo(90, y);
        ctx.lineTo(ART_W - 90, y);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(ART_W / 2, 680);
      ctx.rotate(left ? -0.035 : 0.035);
      ctx.shadowColor = '#34251550';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#fff';
      if (image) {
        const scale = Math.min(802 / image.width, 860 / image.height);
        const w = image.width * scale, h = image.height * scale;
        ctx.fillRect(-w / 2 - 24, -h / 2 - 24, w + 48, h + 56);
        ctx.shadowColor = 'transparent';
        ctx.drawImage(image, -w / 2, -h / 2, w, h);
        ctx.fillStyle = '#e6cb91bb';
        ctx.fillRect(-115, -h / 2 - 48, 230, 56);
      }
      ctx.restore();
      ctx.font = '500 36px "Space Grotesk", "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(note.caption[lang], 92, 1296, ART_W - 184);
    } else if (group) {
      drawWorkPage(ctx, key, group, state, getCachedImg, grain);
    } else {
      drawInnerPage(ctx, key as InnerPage, state, halftone);
    }

    ctx.restore();
    let texture = prints.get(key);
    if (!texture) {
      texture = toTexture(canvas, true, maxAniso);
      prints.set(key, texture);
      materials.get(key)!.map = texture;
    } else {
      texture.needsUpdate = true;
    }
    renderer.initTexture(texture);
  }

  return {
    regions: { ...workPages, ...CONTACT_REGIONS },
    bind(key, material) {
      materials.set(key, material);
      material.map = blank;
    },
    invalidate(key) {
      if (key) dirty.add(key);
      else keys.forEach(k => dirty.add(k));
    },
    paint(first, last) {
      if (!dirty.size) return;
      for (let i = (first - 1) * 2; i < last * 2; i++) drawPage(keys[i]);
    },
    prepareOne() {
      const next = dirty.values().next();
      if (!next.done) drawPage(next.value);
      return dirty.size > 0;
    },
    dispose() {
      blank.dispose();
      prints.forEach(texture => texture.dispose());
      prints.clear();
      materials.clear();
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
