// Draw into the existing grain canvas. A fixed seed keeps the fibres in
// register across colour, height and roughness, including after a switch.
export function paintGrain(ctx: CanvasRenderingContext2D, material: 'linen' | 'industrial') {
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
      n * Math.PI / 6.4 + 0.34 * Math.sin(n * cycle * 9) + 0.16 * Math.sin(n * cycle * 20));
    const warp = yarns(width);
    const weft = yarns(height);
    const dye = Float32Array.from(warp, () => noise() * 27);
    const crossDrift = Float32Array.from(warp, (_, x) => 0.39 * Math.cos(x * cycle * 3) + 0.18 * Math.sin(x * cycle * 12));
    for (let y = 0; y < height; y++) {
      const row = noise() * 27;
      const drift = 0.42 * Math.sin(y * cycle * 2) + 0.13 * Math.sin(y * cycle * 16);
      for (let x = 0; x < width; x++) {
        const u = Math.sin(warp[x] + drift);
        const v = Math.sin(weft[y] + crossDrift[x]);
        const top = u * v > 0 ? u : v;
        // Short irregular fibres break up straight runs of thread.
        dye[x] = 0.985 * dye[x] + noise() * 7;
        grey(87 + top * top * 84 + dye[x] + row * 0.6 + noise() * 60);
      }
    }
  }
  for (let y = 0; y < ctx.canvas.height; y += height) {
    for (let x = 0; x < ctx.canvas.width; x += width) ctx.putImageData(image, x, y);
  }
}

// Full-board variations are applied once per material change. The same
// grain goes into the finish maps so that wear stays put while rotating.
export function ageSurface(ctx: CanvasRenderingContext2D, material: 'grimoire' | 'thai-codex' | 'linen') {
  let state = 2229;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const { width, height } = ctx.canvas;
  const paper = material === 'thai-codex';
  const cloth = material === 'linen';
  ctx.save();
  if (paper) {
    ctx.fillStyle = '#a3a3a3';
    ctx.fillRect(0, 0, width, height);
  }
  // Broad, mottled dye and patches where the hide has been rubbed smooth.
  if (!cloth) {
    for (let n = 0; n < 120; n++) {
      const x = random() * width, y = random() * height;
      const radius = 30 + random() * 210;
      const tint = ctx.createRadialGradient(x, y, 0, x, y, radius);
      tint.addColorStop(0, random() > 0.54 ? 'white' : 'black');
      tint.addColorStop(1, 'transparent');
      ctx.globalAlpha = paper ? 0.09 : 0.13;
      ctx.fillStyle = tint;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  // Torn mulberry fibres, slubs along the weave, or fine scratches on hide.
  const count = paper ? 10000 : cloth ? 2300 : 1200;
  for (let n = 0; n < count; n++) {
    const x = random() * width, y = random() * height;
    const angle = cloth ? (n % 2) * Math.PI / 2 : random() * Math.PI * 2;
    const length = 3 + random() ** 4 * (paper ? 62 : 41);
    const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
    const curl = (random() - 0.5) * (paper ? 0.65 : 0.08);
    ctx.lineWidth = 0.6 + random() ** 3 * (paper ? 3.8 : 2.5);
    ctx.strokeStyle = random() < 0.5 ? '#151515' : 'white';
    ctx.globalAlpha = 0.08 + random() * (paper ? 0.45 : 0.25);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx / 2 + dy * curl, y + dy / 2 - dx * curl, x + dx, y + dy);
    ctx.stroke();
  }
  ctx.restore();
}
