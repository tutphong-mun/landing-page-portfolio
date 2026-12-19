// Material proofs use the same print layout, camera and studio lighting.
export type CoverMaterial = 'passport' | 'linen' | 'industrial';

// Only the front board has separate foil and paper masks. Keep the other
// surfaces consistent when looking at the spine or turning the book over.
export const finishes = {
  passport: {
    front: { bumpScale: 0.045, metalness: 0.72, roughness: 0.92, envMapIntensity: 1.55 },
    back: { bumpScale: 0.048, metalness: 0.04, roughness: 0.78, envMapIntensity: 0.6 },
    rim: { metalness: 0.05, roughness: 0.76 },
  },
  linen: {
    front: { bumpScale: 0.018, metalness: 0, roughness: 0.99, envMapIntensity: 0.36 },
    back: { bumpScale: 0.018, metalness: 0, roughness: 0.96, envMapIntensity: 0.36 },
    rim: { metalness: 0, roughness: 0.94 },
  },
  industrial: {
    front: { bumpScale: 0.008, metalness: 0.66, roughness: 0.42, envMapIntensity: 1.22 },
    back: { bumpScale: 0.008, metalness: 0.66, roughness: 0.35, envMapIntensity: 1.15 },
    rim: { metalness: 0.86, roughness: 0.27 },
  },
};

export const samples = {
  linen: {
    base: ['#365dbc', '#2449a8', '#193786'], ink: '#fff0d1',
    spine: '#1c408e', rim: '#1c3a87', recess: '#0e2457',
  },
  industrial: {
    base: ['#d9dde2', '#c7cacc', '#adb4bd'], ink: '#21262c',
    spine: '#a5abb4', rim: '#b9bfc7', recess: '#454c54',
  },
};

// Draw into the existing grain canvas. A fixed seed keeps the fibres in
// register across colour, height and roughness, including after a switch.
export function paintGrain(ctx: CanvasRenderingContext2D, material: keyof typeof samples) {
  // Repeat an even number of yarns. Run the metal strokes the full width
  // so that no vertical seam cuts across the brushing.
  const width = material === 'linen' ? 512 : ctx.canvas.width;
  const height = material === 'linen' ? 512 : 320;
  const image = ctx.createImageData(width, height);
  const pixels = image.data;
  let seed = 927;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296 - 0.5;
  };
  let i = 0;
  const grey = (v: number) => {
    pixels[i++] = v;
    pixels[i++] = v;
    pixels[i++] = v;
    pixels[i++] = 255;
  };
  if (material === 'industrial') {
    // Long overlapping abrasive strokes with a different cut on each pass.
    for (let y = 0; y < height; y++) {
      const line = 128 + noise() * 46;
      let streak = noise() * 85;
      for (let x = 0; x < width; x++) {
        streak = streak * 0.985 + noise() * 19;
        grey(line + streak + noise() * 26);
      }
    }
  } else {
    // Alternating warp and weft. Perturb the yarn centres and dye so that
    // the weave stays irregular even on the uninterrupted areas of cloth.
    const cycle = 2 * Math.PI / width;
    const yarns = (length: number) => Float32Array.from({ length }, (_, n) =>
      n * Math.PI / 6.4 + 0.18 * Math.sin(n * cycle * 9) + 0.08 * Math.sin(n * cycle * 20));
    const warp = yarns(width);
    const weft = yarns(height);
    const dye = Float32Array.from(warp, () => noise() * 27);
    const crossDrift = Float32Array.from(warp, (_, x) => 0.19 * Math.cos(x * cycle * 3) + 0.08 * Math.sin(x * cycle * 12));
    for (let y = 0; y < height; y++) {
      const row = noise() * 27;
      const drift = 0.21 * Math.sin(y * cycle * 2) + 0.05 * Math.sin(y * cycle * 16);
      for (let x = 0; x < width; x++) {
        const u = Math.sin(warp[x] + drift);
        const v = Math.sin(weft[y] + crossDrift[x]);
        const top = u * v > 0 ? u : v;
        // Short irregular fibres break up straight runs of thread.
        dye[x] = 0.985 * dye[x] + noise() * 7;
        grey(82 + top * top * 94 + dye[x] + row + noise() * 54);
      }
    }
  }
  for (let y = 0; y < ctx.canvas.height; y += height) {
    for (let x = 0; x < ctx.canvas.width; x += width) ctx.putImageData(image, x, y);
  }
}
