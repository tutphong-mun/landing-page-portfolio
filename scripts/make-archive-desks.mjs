// Run with node scripts/make-archive-desks.mjs. At the binder scale 4 px = 1 mm.
// Bake a fixed grain so camera movement never resamples a new pattern.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const dir = 'public/media/passport/desks';
await mkdir(dir, { recursive: true });
const width = 2400,
  height = 1600;
let seed = 3427;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grid = Float32Array.from({ length: 512 * 512 }, () => random() - 0.5);
const at = (x, y) => grid[((y & 511) << 9) + (x & 511)];
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let u = x - i,
    v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  return (
    (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  );
}
function walnut(x, y) {
  // Continuous, wavy bands with an occasional eye and fine open pores.
  const knot = Math.exp(-(((x - 408) / 228) ** 2 + ((y - 570) / 85) ** 2));
  const growth =
    y +
    34 * noise(x / 795, y / 320) +
    9 * noise(x / 322, y / 125) +
    0.74 * noise(x / 67, y / 18) +
    (y - 570) * 1.1 * knot;
  const ring = growth * 0.133 + noise(x / 690, growth / 67) * 3;
  const fibers = noise(x / 112, growth / 2.7);
  return (
    34 * noise(x / 830, growth / 84) +
    18 * noise(x / 339, growth / 21) +
    7 * Math.sin(ring) -
    13 * Math.pow(0.5 + 0.5 * Math.cos(ring), 9) +
    23 * fibers +
    13 * noise(x / 56, growth * 0.95) -
    14 * knot -
    22 * Math.max(0, fibers * 3 - 0.7)
  );
}
function leather(x, y) {
  // Distance between the nearest two raised cells creates recessed creases.
  const u = x / 8.1 + 0.36 * noise(x / 11, y / 10),
    v = y / 6.3 + 0.33 * noise(x / 13, y / 8);
  let a = 9,
    b = 9;
  for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
    for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
      const d = (u - i - 0.5 - at(i, j) * 0.87) ** 2 + (v - j - 0.5 - at(j + 80, i) * 0.87) ** 2;
      if (d < a) {
        b = a;
        a = d;
      } else if (d < b) b = d;
    }
  }
  const seam = Math.sqrt(b) - Math.sqrt(a);
  return 6 - 17 * Math.exp(-seam * 11) - 8 * a + 11 * noise(x / 36, y / 28) + 9 * noise(x / 340, y / 240);
}
function concrete(x, y) {
  let value = 0;
  for (let scale = 318; scale >= 2; scale /= 2.3)
    value += noise(x / scale, y / scale) * (11 + scale ** 0.35 * 4);
  return value * 0.53 + 6 * noise(x / 60, y / 1.6);
}

function overlay(id) {
  let svg = '';
  const path = (d, opacity = 0.35, weight = 1) =>
    (svg += '<path d="' + d + '" fill="none" opacity="' + opacity + '" stroke-width="' + weight + '"/>');
  const text = (x, y, value, sz = 15) =>
    (svg +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-family="monospace" font-size="' +
      sz +
      '" fill="currentColor" stroke="none" opacity=".58">' +
      value +
      '</text>');
  const blue = id === 'blueprint';
  if (blue || id === 'cutting') {
    const interval = blue ? 32 : 40;
    for (let i = -40; i <= 40; i++) {
      const dx = 1200 + i * interval,
        dy = 800 + i * interval;
      const major = i % 5 === 0;
      path('M' + dx + ' 0V1600 M0 ' + dy + 'H2400', major ? 0.34 : blue ? 0.13 : 0.19, major ? 1.65 : 1.1);
      if (!blue) {
        if (major) {
          for (const y of [252, 1367]) text(dx + 5, y, String(i + 30).padStart(2, '0'));
          for (const x of [251, 2127]) text(x, dy - 5, String(i + 20).padStart(2, '0'));
        }
        for (let k = 0; k < 5; k++) {
          const s = k * 8,
            len = k ? 4 : 11;
          path(
            'M' +
              (dx + s) +
              ' 260v' +
              len +
              ' M' +
              (dx + s) +
              ' 1340v-' +
              len +
              ' M280 ' +
              (dy + s) +
              'h' +
              len +
              ' M2120 ' +
              (dy + s) +
              'h-' +
              len,
            0.38,
          );
        }
      } else if (major) {
        for (let j = -4; j <= 4; j++)
          path('M' + (dx - 10) + ' ' + (800 + j * 160) + 'h20m-10 -10v20', 0.56, 1.4);
      }
    }
    if (blue) {
      // A wire-ring section, projection guides and a dimension line.
      for (const [x, y] of [
        [459, 477],
        [1940, 1108],
      ]) {
        svg += '<g transform="translate(' + x + ' ' + y + ')">';
        for (const r of [112, 126, 160])
          svg += '<circle r="' + r + '" fill="none" opacity=".46" stroke-width="1.6"/>';
        path('M-220 0H220M0 -235V190M-200 -200L190 190M-192 -67H185M-192 67H185', 0.4);
        path('M-160 -177V-240M160 -177V-240M-160 -209H160M-166 -203l12 -12M154 -203l12 -12', 0.68, 1.6);
        text(-36, -219, 'Ø 17.8', 18);
        text(-158, 224, 'RING  /  SECTION   A–A', 14);
        svg += '</g>';
      }
    } else {
      for (const transform of ['translate(280 1340)', 'translate(2120 260) scale(-1 -1)']) {
        svg += '<g transform="' + transform + '">';
        for (const a of [30, 45, 60]) {
          path(
            'M0 0l' + 720 * Math.cos((a * Math.PI) / 180) + ' -' + 720 * Math.sin((a * Math.PI) / 180),
            0.34,
            1.5,
          );
          text(232 * Math.cos((a * Math.PI) / 180), -232 * Math.sin((a * Math.PI) / 180) - 6, a + '°');
        }
        path('M0 -207A207 207 0 0 1 207 0', 0.43);
        svg += '</g>';
      }
      for (let i = 0; i < 164; i++)
        path(
          'M' +
            random() * width +
            ' ' +
            random() * height +
            'l' +
            (random() - 0.5) * 750 +
            ' ' +
            (random() - 0.5) * 550,
          0.03 + 0.072 * random(),
          0.4 + random(),
        );
    }
  }
  if (id === 'concrete') {
    for (let i = 0; i < 5900; i++) {
      const x = random() * width,
        y = random() * height,
        r = 0.4 + 3.8 * random() ** 7;
      svg +=
        '<ellipse cx="' +
        x +
        '" cy="' +
        y +
        '" rx="' +
        r +
        '" ry="' +
        r * 0.71 +
        '" fill="#342c26" stroke="none" opacity="' +
        random() * 0.32 +
        '"/>';
      path(
        'M' + (x - r * 0.7) + ' ' + (y + r * 0.5) + 'q' + r * 0.8 + ' ' + r * 0.65 + ' ' + r * 1.42 + ' 0',
        0.26,
      );
    }
  }
  const ink = blue ? '#add7ff' : '#e6efd5';
  return Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" color="' +
      ink +
      '" stroke="' +
      ink +
      '">' +
      svg +
      '</svg>',
  );
}

for (const [id, base, grain, relief] of [
  ['graphite', [37, 37, 40], 19, (x, y) => 7 * noise(x / 3, y / 3) + 5 * noise(x / 130, y / 114)],
  ['cutting', [24, 63, 53], 12],
  ['concrete', [168, 164, 156], 17, concrete],
  ['walnut', [76, 51, 40], 12, walnut],
  ['burgundy', [73, 29, 38], 11, leather],
  ['blueprint', [23, 57, 97], 13],
]) {
  const buf = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const change = (random() + random() - 1) * grain + (relief?.(x, y) ?? 0);
      for (let k = 0; k < 3; k++)
        buf[(y * width + x) * 3 + k] = Math.max(0, Math.min(255, Math.round(base[k] + change)));
    }
  const source = sharp(buf, { raw: { width, height, channels: 3 } });
  if (['cutting', 'concrete', 'blueprint'].includes(id)) source.composite([{ input: overlay(id) }]);
  const { size } = await source.webp({ quality: 89 }).toFile(dir + '/' + id + '.webp');
  console.log(id, Math.round(size / 1024), 'KiB');
}

// One preview strip keeps the picker independent of the six full maps.
const names = ['graphite', 'cutting', 'concrete', 'walnut', 'burgundy', 'blueprint'];
const samples = await Promise.all(
  names.map(async (id, i) => {
    const w = id === 'blueprint' ? 700 : id === 'burgundy' ? 346 : 590;
    const input = await sharp(dir + '/' + id + '.webp')
      .extract({ left: Math.round(460 - w / 2), top: 400, width: w, height: Math.round(w / 3) })
      .resize(360, 120)
      .png()
      .toBuffer();
    return { input, left: 0, top: i * 120 };
  }),
);
await sharp({ create: { width: 360, height: 720, channels: 3, background: '#ffffff' } })
  .composite(samples)
  .webp({ quality: 94 })
  .toFile(dir + '/samples.webp');
