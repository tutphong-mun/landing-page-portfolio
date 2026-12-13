// Generates two mathematically seamless (toroidally wrapped) 512x512 RGBA
// organic grain textures for the Designer Passport:
//   1. public/media/passport/paper-grain.webp (< 35 KB) — organic cotton-rag
//      mineral flecks & micro-fibers inspired by Pun's reference (zero grid,
//      zero cloudy blotches).
//   2. public/media/passport/mat-grain.webp   (< 35 KB) — fine matte
//      self-healing PVC/vinyl cutting mat micro-grain (zero camo blotches).
//
// Usage: node scripts/make-passport-grains.mjs
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const OUT_DIR = resolve('public/media/passport');
const SIZE = 512;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function blendPixel(buf, x, y, sr, sg, sb, sa) {
  if (sa <= 0.002) return;
  const wx = ((x % SIZE) + SIZE) % SIZE;
  const wy = ((y % SIZE) + SIZE) % SIZE;
  const idx = (wy * SIZE + wx) * 4;
  const da = buf[idx + 3];
  const outA = sa + da * (1 - sa);
  if (outA <= 0.0001) return;
  buf[idx] = (sr * sa + buf[idx] * da * (1 - sa)) / outA;
  buf[idx + 1] = (sg * sa + buf[idx + 1] * da * (1 - sa)) / outA;
  buf[idx + 2] = (sb * sa + buf[idx + 2] * da * (1 - sa)) / outA;
  buf[idx + 3] = outA;
}

function stampOrganicFleck(buf, cx, cy, rx, ry, angle, r, g, b, alpha, softness) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const bound = Math.ceil(Math.max(rx, ry) + 1.5);
  const x0 = Math.floor(cx) - bound;
  const x1 = Math.ceil(cx) + bound;
  const y0 = Math.floor(cy) - bound;
  const y1 = Math.ceil(cy) + bound;

  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - cx;
      const dy = py + 0.5 - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = Math.hypot(lx / rx, ly / ry);
      if (d < 1) {
        const falloff = Math.pow(1 - d * d, softness);
        blendPixel(buf, px, py, r, g, b, alpha * falloff);
      }
    }
  }
}

function stampMicroFiber(buf, x0, y0, len, angle, bend, r, g, b, alpha) {
  const steps = Math.max(8, Math.ceil(len * 2.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = angle + bend * (t - 0.5);
    const px = x0 + Math.cos(a) * (len * t);
    const py = y0 + Math.sin(a) * (len * t);
    const taper = Math.sin(t * Math.PI);
    stampOrganicFleck(buf, px, py, 0.7, 0.7, 0, r, g, b, alpha * taper * 0.55, 1.0);
  }
}

function toUint8Buffer(fbuf, defaultRGB) {
  const out = Buffer.alloc(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE * 4; i += 4) {
    const a = Math.max(0, Math.min(255, Math.round(fbuf[i + 3] * 255)));
    if (a < 3) {
      out[i] = defaultRGB[0];
      out[i + 1] = defaultRGB[1];
      out[i + 2] = defaultRGB[2];
      out[i + 3] = 0;
    } else {
      out[i] = Math.max(0, Math.min(255, Math.round(fbuf[i])));
      out[i + 1] = Math.max(0, Math.min(255, Math.round(fbuf[i + 1])));
      out[i + 2] = Math.max(0, Math.min(255, Math.round(fbuf[i + 2])));
      out[i + 3] = a;
    }
  }
  return out;
}

async function encodeWebpUnderBudget(rgbaBuf, outPath, maxBytes) {
  let chosen = null;
  let chosenCfg = '';
  const attempts = [
    { q: 82, aq: 92 },
    { q: 76, aq: 84 },
    { q: 70, aq: 74 },
    { q: 64, aq: 64 },
    { q: 58, aq: 54 },
    { q: 52, aq: 44 },
    { q: 46, aq: 36 },
  ];
  for (const { q, aq } of attempts) {
    const buf = await sharp(rgbaBuf, { raw: { width: SIZE, height: SIZE, channels: 4 } })
      .webp({ quality: q, alphaQuality: aq, effort: 6 })
      .toBuffer();
    chosen = buf;
    chosenCfg = `q=${q},aq=${aq}`;
    if (buf.length <= maxBytes) break;
  }
  writeFileSync(outPath, chosen);
  const kb = (statSync(outPath).size / 1024).toFixed(1);
  console.log(`Wrote ${outPath} (${SIZE}x${SIZE} RGBA, ${kb} KB, ${chosenCfg})`);
}

async function makePaperGrain() {
  const rand = mulberry32(2026045);
  const fbuf = new Float32Array(SIZE * SIZE * 4);

  // Pure organic mineral/cotton flecks directly matching Pun's uploaded reference:
  // crystal-clean transparent background, zero grid, zero cloudy blotches.
  const darkPalette = [
    [54, 44, 34],   // warm dark umber
    [78, 65, 50],   // warm sepia
    [102, 87, 70],  // raw cotton taupe
    [38, 33, 28],   // warm charcoal speck
  ];

  // Primary organic flecks: varied radii (0.7px - 3.2px) & soft opacities
  const FLECK_COUNT = 1050;
  for (let i = 0; i < FLECK_COUNT; i++) {
    const cx = rand() * SIZE;
    const cy = rand() * SIZE;
    const u = rand();
    const baseR =
      u < 0.62 ? 0.72 + rand() * 0.75 :
      u < 0.90 ? 1.45 + rand() * 0.95 :
      2.35 + rand() * 0.9;
    const aspect = 0.68 + rand() * 0.64;
    const angle = rand() * Math.PI;
    const isLight = rand() < 0.14;
    const [r, g, b] = isLight
      ? [255, 251, 243]
      : darkPalette[Math.floor(rand() * darkPalette.length)];
    const alpha = isLight ? 0.34 + rand() * 0.42 : 0.24 + rand() * 0.64;
    const softness = 0.8 + rand() * 0.85;
    stampOrganicFleck(fbuf, cx, cy, baseR, baseR * aspect, angle, r, g, b, alpha, softness);

    // Natural organic micro-clustering (~26% have a nearby tiny satellite fleck)
    if (rand() < 0.26) {
      const dist = 2.4 + rand() * 6.5;
      const theta = rand() * Math.PI * 2;
      const subR = 0.65 + rand() * 0.8;
      stampOrganicFleck(
        fbuf,
        cx + Math.cos(theta) * dist,
        cy + Math.sin(theta) * dist,
        subR,
        subR * (0.7 + rand() * 0.5),
        rand() * Math.PI,
        r,
        g,
        b,
        alpha * (0.55 + rand() * 0.35),
        1.0
      );
    }
  }

  // Delicate curved handmade cotton paper micro-fibers
  for (let i = 0; i < 72; i++) {
    const x0 = rand() * SIZE;
    const y0 = rand() * SIZE;
    const len = 4.5 + rand() * 7.5;
    const angle = rand() * Math.PI * 2;
    const bend = (rand() - 0.5) * 1.15;
    const [r, g, b] = darkPalette[Math.floor(rand() * darkPalette.length)];
    stampMicroFiber(fbuf, x0, y0, len, angle, bend, r, g, b, 0.28 + rand() * 0.36);
  }

  await encodeWebpUnderBudget(
    toUint8Buffer(fbuf, [74, 61, 47]),
    resolve(OUT_DIR, 'paper-grain.webp'),
    33 * 1024
  );
}

async function makeMatGrain() {
  const rand = mulberry32(2026099);
  const fbuf = new Float32Array(SIZE * SIZE * 4);

  // Fine tactile self-healing matte PVC/vinyl cutting mat micro-grain:
  // Thousands of uniform-scale fine organic micro-pebbles (0.65px - 1.55px)
  // scattered evenly with zero cloudy camo blotches and zero regular grid.
  // Balanced dark micro-pits + gentle pale-mint matte light-scattering specks
  // so it looks crisp on both daylight emerald AND nocturnal dark slate-green!
  const GRAIN_COUNT = 2600;
  for (let i = 0; i < GRAIN_COUNT; i++) {
    const cx = rand() * SIZE;
    const cy = rand() * SIZE;
    const u = rand();
    const rad = u < 0.72 ? 0.65 + rand() * 0.52 : 1.15 + rand() * 0.45;
    const aspect = 0.74 + rand() * 0.52;
    const angle = rand() * Math.PI;
    const isLight = rand() < 0.36;
    if (isLight) {
      // Soft matte specular tooth (visible on both emerald and dark night mat)
      stampOrganicFleck(
        fbuf,
        cx,
        cy,
        rad,
        rad * aspect,
        angle,
        214,
        242,
        224,
        0.16 + rand() * 0.28,
        0.95
      );
    } else {
      // Subtle matte rubber pit
      stampOrganicFleck(
        fbuf,
        cx,
        cy,
        rad,
        rad * aspect,
        angle,
        8,
        26,
        16,
        0.22 + rand() * 0.36,
        0.95
      );
    }
  }

  await encodeWebpUnderBudget(
    toUint8Buffer(fbuf, [12, 34, 22]),
    resolve(OUT_DIR, 'mat-grain.webp'),
    33 * 1024
  );
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  await makePaperGrain();
  await makeMatGrain();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
