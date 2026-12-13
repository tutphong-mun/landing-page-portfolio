// Converts public/media/about-portrait-920.webp into a crisp 45°-rotated
// cobalt-blue (#354CE6) halftone dot-screen portrait on warm ivory (#F4F0E8)
// matching the Designer Passport reference (ref-2.png).
//
// Usage: node scripts/make-passport-halftone.mjs
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

const INPUT = resolve('public/media/about-portrait-920.webp');
const OUTPUT = resolve('public/media/passport/profile-halftone.webp');

const WIDTH = 640;
const HEIGHT = 760;

// Brand palette (matches ref-2.png)
const INK = [0x35, 0x4c, 0xe6]; // #354CE6 cobalt blue
const PAPER = [0xf4, 0xf0, 0xe8]; // #F4F0E8 warm ivory

// 45° halftone dot screen parameters
const CELL = 6.4; // Crisp editorial dot pitch (~100 dots across)
const ANGLE = (45 * Math.PI) / 180;
const COS = Math.cos(ANGLE);
const SIN = Math.sin(ANGLE);
const SS = 3; // 3x3 supersampling per pixel

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// Editorial duotone tonal curve: keeps skin highlights clean and expressive,
// preserves smile/eyes midtone clarity, and keeps hair/sleeves rich cobalt.
function toneCurve(lum) {
  // Gentle highlight lift via gamma 0.84 + clean black/white points
  const lifted = Math.pow(clamp01(lum), 0.84);
  const t = clamp01((lifted - 0.05) / 0.90);
  const s = t * t * (3 - 2 * t);
  return clamp01(t * 0.62 + s * 0.38);
}

// Airy sunlit studio backdrop behind the transparent portrait cutout so all 4
// edges of the passport photo are crisply defined against the #F4F0E8 page
// while keeping the portrait bright and unmistakable (matching ref-2.png).
function backdropLuminance(x, y) {
  const nx = x / WIDTH;
  const ny = y / HEIGHT;
  // Bright airy diagonal studio light: very light upper-left, gently deeper lower-right
  let bg = 0.925 - 0.075 * nx - 0.055 * ny;
  // Soft architectural window shadow accent on right edge (echoing ref-2.png)
  const band = Math.exp(-Math.pow((nx - 0.90) / 0.14, 2));
  bg -= 0.08 * band * (0.25 + 0.75 * ny);
  return clamp01(bg);
}

async function main() {
  mkdirSync(dirname(OUTPUT), { recursive: true });

  const meta = await sharp(INPUT).metadata();
  const srcW = meta.width ?? 920;
  const srcH = meta.height ?? 920;
  const targetRatio = WIDTH / HEIGHT;

  // Add subtle headroom padding so the top of the hair breathes cleanly
  const topPad = 48;
  const paddedBuf = await sharp(INPUT)
    .ensureAlpha()
    .extend({ top: topPad, bottom: 0, left: 0, right: 0, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const paddedH = srcH + topPad;
  const cropH = paddedH;
  const cropW = Math.min(srcW, Math.round(cropH * targetRatio));
  const left = Math.max(0, Math.min(srcW - cropW, Math.round((srcW - cropW) * 0.48)));

  const { data: rgba } = await sharp(paddedBuf)
    .extract({ left, top: 0, width: cropW, height: cropH })
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'north' })
    .sharpen({ sigma: 1.1, m1: 1.0, m2: 1.6 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const lumField = new Float32Array(WIDTH * HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const idx = (y * WIDTH + x) * 4;
      const r = rgba[idx] / 255;
      const g = rgba[idx + 1] / 255;
      const b = rgba[idx + 2] / 255;
      const a = rgba[idx + 3] / 255;

      // Red-favored luminance keeps warm skin tones bright and sculptural
      const subjectLum = toneCurve(0.42 * r + 0.48 * g + 0.10 * b);
      const bgLum = backdropLuminance(x, y);

      lumField[y * WIDTH + x] = subjectLum * a + bgLum * (1 - a);
    }
  }

  const out = Buffer.alloc(WIDTH * HEIGHT * 3);
  const invSS = 1 / SS;
  const maxR = CELL * 0.71;
  // Quantize ink blend to 6 discrete ramp steps so lossless/near-lossless WebP
  // compresses dramatically smaller while staying smoothly anti-aliased.
  const LEVELS = 6;

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      let inkAccum = 0;

      for (let sy = 0; sy < SS; sy++) {
        const py = y + (sy + 0.5) * invSS;
        for (let sx = 0; sx < SS; sx++) {
          const px = x + (sx + 0.5) * invSS;

          const u = px * COS + py * SIN;
          const v = -px * SIN + py * COS;

          const cu = (Math.floor(u / CELL) + 0.5) * CELL;
          const cv = (Math.floor(v / CELL) + 0.5) * CELL;

          const cx = Math.round(cu * COS - cv * SIN);
          const cy = Math.round(cu * SIN + cv * COS);
          const sxC = cx < 0 ? 0 : cx >= WIDTH ? WIDTH - 1 : cx;
          const syC = cy < 0 ? 0 : cy >= HEIGHT ? HEIGHT - 1 : cy;

          const cellLum = lumField[syC * WIDTH + sxC];
          const localLum = lumField[y * WIDTH + x];
          const lum = cellLum * 0.64 + localLum * 0.36;

          const darkness = clamp01(1 - lum);
          const radius = Math.sqrt(darkness) * maxR;

          const dist = Math.hypot(u - cu, v - cv);
          if (dist < radius - 0.35) {
            inkAccum += 1;
          } else if (dist < radius + 0.35) {
            inkAccum += (radius + 0.35 - dist) / 0.7;
          }
        }
      }

      const rawInk = inkAccum / (SS * SS);
      const ink = Math.round(rawInk * LEVELS) / LEVELS;
      const oIdx = (y * WIDTH + x) * 3;
      out[oIdx] = Math.round(PAPER[0] * (1 - ink) + INK[0] * ink);
      out[oIdx + 1] = Math.round(PAPER[1] * (1 - ink) + INK[1] * ink);
      out[oIdx + 2] = Math.round(PAPER[2] * (1 - ink) + INK[2] * ink);
    }
  }

  // Try lossless WebP first (ideal for crisp 7-color duotone screens); fallback to
  // high-effort lossy if lossless exceeds 78 KB.
  const img = sharp(out, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } });
  const losslessBuf = await img.clone().webp({ lossless: true, effort: 6 }).toBuffer();
  let chosenBuf = losslessBuf;
  let mode = 'lossless';
  if (losslessBuf.length > 78 * 1024) {
    for (const q of [76, 68, 60, 52, 46, 40]) {
      const buf = await img.clone().webp({ quality: q, effort: 6, preset: 'drawing' }).toBuffer();
      chosenBuf = buf;
      mode = `lossy-q${q}`;
      if (buf.length <= 78 * 1024) break;
    }
  }
  writeFileSync(OUTPUT, chosenBuf);

  const bytes = statSync(OUTPUT).size;
  console.log(
    `Wrote ${OUTPUT} (${WIDTH}x${HEIGHT}, ${(bytes / 1024).toFixed(1)} KB, mode=${mode}, lossless=${(losslessBuf.length / 1024).toFixed(1)} KB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
