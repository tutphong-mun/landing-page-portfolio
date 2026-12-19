import type { CoverMaterial } from '../../data/cover-samples';

type Surface = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const turn = Math.PI * 2;

function diamond(c: Surface, x: number, y: number, w: number, h: number) {
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x + w, y);
  c.lineTo(x, y + h);
  c.lineTo(x - w, y);
  c.closePath();
  c.fill();
}

// Draw in print units. Reuse this die for colour, relief, metalness and
// roughness; the back has its hinge on the opposite side of the page.
export function tooling(c: Surface, material: CoverMaterial, scale: number, ink: Paint, back = false) {
  if (material !== 'grimoire' && material !== 'thai-codex') return;
  const w = c.canvas.width / scale, h = c.canvas.height / scale;
  const left = back ? 40 : 92, right = w - (back ? 92 : 40);
  const top = 48, bottom = h - top;
  const thai = material === 'thai-codex';
  c.save();
  c.scale(scale, scale);
  c.strokeStyle = c.fillStyle = ink;
  for (const pad of [0, 10]) {
    c.lineWidth = pad ? 1.6 : 3.5;
    c.beginPath();
    c.roundRect(left + pad, top + pad, right - left - pad * 2, bottom - top - pad * 2, 35 - pad);
    c.stroke();
  }
  for (const x of [left, right]) {
    for (const y of [top, bottom]) {
      c.save();
      c.translate(x, y);
      c.scale(x === left ? 1 : -1, y === top ? 1 : -1);
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(0, 98);
      c.lineTo(0, 44);
      c.lineTo(44, 0);
      c.lineTo(98, 0);
      c.stroke();
      diamond(c, 16, 16, 6, 6);
      if (thai) {
        c.beginPath();
        c.moveTo(26, 26);
        c.quadraticCurveTo(23, 43, 48, 48);
        c.quadraticCurveTo(43, 23, 26, 26);
        c.fill();
        diamond(c, 24, 57, 4, 13);
        diamond(c, 57, 24, 13, 4);
      }
      c.restore();
    }
  }
  c.translate(w * (back ? 0.475 : 0.525), h * (back ? 0.5 : 0.57));
  if (thai) {
    for (const side of [-1, 1]) {
      for (let i = -2; i <= 2; i++) {
        diamond(c, 22 * i, side * (back ? 213 : 269), i ? 5 : 10, i ? 7 : 17);
      }
    }
  } else {
    if (back) c.scale(0.78, 0.78);
    c.lineWidth = 2.5;
    for (const r of [273, 291]) {
      c.beginPath();
      c.arc(0, 0, r, 0, turn);
      c.stroke();
    }
    // Four offset squares form a star chart around the dotted mark.
    c.save();
    c.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      c.strokeRect(-260, -260, 520, 520);
      c.rotate(turn / 16);
    }
    c.restore();
    for (let i = 0; i < 96; i++) {
      if (i % 12 === 0) diamond(c, 0, -315, 7, i % 24 ? 22 : 43);
      c.fillRect(-1.4, -287, 2.8, i % 4 ? 6 : 11);
      c.rotate(turn / 96);
    }
  }
  c.restore();
}

// Inked maker's seal. Small gaps and a second imperfect contour leave
// some of the paper fibres visible through the impression.
export function seal(c: Surface, scale: number, ink = '#ac331f') {
  c.save();
  c.translate(c.canvas.width - 191 * scale, c.canvas.height - 264 * scale);
  c.scale(scale, scale);
  c.rotate(-0.105);
  c.strokeStyle = c.fillStyle = ink;
  c.globalAlpha = 0.86;
  c.lineWidth = 6;
  c.beginPath();
  c.roundRect(-51, -51, 102, 102, 9);
  c.stroke();
  c.setLineDash([17, 3, 32, 1]);
  c.lineWidth = 2;
  c.strokeRect(-44, -45, 89, 90);
  c.setLineDash([]);
  c.fillRect(-32, -16, 64, 12);
  c.fillRect(-16, -33, 13, 57);
  c.fillRect(-16, 21, 48, 12);
  c.fillRect(20, 6, 12, 18);
  diamond(c, 16, -28, 7, 8);
  c.restore();
}

// A slotted metal binding post and its recessed seat.
export function fastener(c: Surface, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.55);
  const steel = c.createLinearGradient(0, -r, 0, r);
  steel.addColorStop(0, '#fafafa');
  steel.addColorStop(0.48, '#b6bdc4');
  steel.addColorStop(1, '#737a85');
  c.fillStyle = steel;
  c.strokeStyle = '#4f5660';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, r, 0, turn);
  c.fill();
  c.stroke();
  c.fillStyle = '#313945';
  c.fillRect(-r * 0.76, -2, 1.52 * r, 4);
  c.restore();
}

export function spineBands(c: Surface, material: CoverMaterial, relief: boolean) {
  const { width, height } = c.canvas;
  const metal = material === 'industrial', leather = material === 'grimoire';
  const cloth = material === 'linen';
  const ink = { passport: '#bfd4f0', grimoire: '#e5b365', linen: '#e8dcbd', 'thai-codex': '#923222', industrial: '#383f45' };
  const bands = leather ? [0.07, 0.22, 0.78, 0.93] : [0.07, 0.93];
  c.save();
  for (const offset of bands) {
    const y = Math.round(offset * height);
    if (leather || metal) {
      const bead = c.createLinearGradient(0, y - 13, 0, y + 13);
      bead.addColorStop(0, 'rgba(0,0,0,.55)');
      bead.addColorStop(0.28, 'rgba(255,255,255,.38)');
      bead.addColorStop(0.82, 'rgba(0,0,0,.08)');
      bead.addColorStop(1, 'rgba(0,0,0,.75)');
      c.fillStyle = bead;
      c.fillRect(0, y - 13, width, 26);
    }
    c.fillStyle = relief ? '#555' : ink[material];
    c.fillRect(0, y - 2, width, cloth ? 8 : 4);
    if (!metal && !cloth) c.fillRect(0, y + 8, width, 2);
  }
  if (leather || material === 'thai-codex') {
    for (const x of [width * 0.25, width * 0.75]) {
      for (const y of [-36, 0, 36]) diamond(c, x, height / 2 + y, y ? 7 : 14, y ? 9 : 21);
    }
  }
  c.restore();
}
