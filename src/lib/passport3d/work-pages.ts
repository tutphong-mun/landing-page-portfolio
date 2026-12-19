import { book } from '../../data/passport-book';
import type { Note, PageKey } from './book-model';
import { projects } from '../../data/projects';
import type { HitRegion, PageRenderState } from './textures';

type Context = CanvasRenderingContext2D;
type Lookup = (path: string) => HTMLImageElement | null;
type ImageCrop = { src: string; focusX: number; focusY: number };
type WorkCard = HitRegion & {
  kind: 'project';
  slug: string;
  title: string;
  no: string;
  caption: [string, string];
  images: ImageCrop[];
  angle: number;
  radius: number;
  featured: boolean;
};

export type WorkPage = PageKey;
export const WORK_PAGES: Partial<Record<PageKey, WorkCard[]>> = {};
export const cards: WorkCard[] = [];
export const notes = new Map<PageKey, Note>();
export function imagePath(name: string) {
  if (!/^[a-zA-Z0-9_/-]+$/.test(name)) throw new Error('Invalid passport image name: ' + name);
  return '/media/' + name + '.webp';
}

for (const spread of book.inner) {
  if (spread.pages) {
    notes.set(spread.left, spread.pages[0]);
    notes.set(spread.right, spread.pages[1]);
  }
  if (spread.kind !== 'gallery') continue;
  const prints = spread.cards;
  const split = prints.length === 1 ? 0 : Math.ceil(prints.length / 2);
  // A solo project gets a facing detail print and one actionable card.
  if (!split) notes.set(spread.left, {
    title: spread.label, image: prints[0].images[0][0], caption: prints[0].caption,
  });
  for (const left of [true, false]) {
    const group = left ? prints.slice(0, split) : prints.slice(split);
    if (!group.length) continue;
    const featured = group.length === 1;
    const archive = spread.theme === 'mint';
    const positions = left
      ? (archive ? [[66,-1.1],[68,1.2]] : [[62,-2.1],[71,1.5]])
      : (archive ? [[94,1.7],[91,-1.9]] : [[97,1.8],[91,-1.9]]);
    WORK_PAGES[left ? spread.left : spread.right] = group.map((print, i) => {
      const { slug, caption } = print;
      const title = print.title ?? projects.find(p => p.slug === slug)?.title;
      if (!title) throw new Error('Missing passport title for ' + slug);
      const no = String(cards.length + 1).padStart(2, '0');
      const [x, degrees] = positions[i];
      const card: WorkCard = {
        id: slug, slug, no, title, kind: 'project', caption, featured,
        images: print.images.map(([name, focusX = 0.5, focusY = 0.5]) => ({ src: imagePath(name), focusX, focusY })),
        labelEn: 'Open ' + no + ' · ' + title, labelTh: 'เปิดอ่าน ' + no + ' · ' + title,
        x, y: 166 + i * 612, w: 864, h: featured ? 1178 : 568,
        angle: degrees * Math.PI / 180, radius: featured ? 46 : 7,
      };
      cards.push(card);
      return card;
    });
  }
}

export const WORK_IMAGES = [...new Set([
  ...cards.flatMap(card => card.images.map(image => image.src)),
  ...Array.from(notes.values(), note => imagePath(note.image)),
])];

// Expand the photo crop within a wider trim, keeping labels and badges at
// their original scale. Both paint and raycast consume these same cards.
export function layoutWorkPages(margin: number) {
  const pages: typeof WORK_PAGES = {};
  for (const key of book.keys) {
    const group = WORK_PAGES[key];
    if (!group) continue;
    pages[key] = group.map(card => ({ ...card, x: card.x - margin, w: card.w + 2 * margin }));
  }
  return pages;
}

const hoverScale = 1.028;
const lift = 5;

// Undo exactly the same transform used to draw the card. The raised footprint
// includes the resting print, so the pointer cannot oscillate along an edge.
export function containsPoint(region: HitRegion, px: number, py: number, hoveredId: string | null) {
  const { x, y, w, h, angle = 0, radius = 0 } = region;
  if (region.kind !== 'project') return px >= x && px <= x + w && py >= y && py <= y + h;
  const raised = hoveredId === region.id;
  const scale = raised ? hoverScale : 1;
  const dx = (px - x - w / 2) / scale;
  const dy = (py - y - h / 2 + (raised ? lift : 0)) / scale;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const u = Math.abs(dx * cos + dy * sin) - w / 2 + radius;
  const v = Math.abs(dy * cos - dx * sin) - h / 2 + radius;
  return Math.max(0, u) ** 2 + Math.max(0, v) ** 2 <= radius ** 2;
}

const sans = '"Space Grotesk", "IBM Plex Sans Thai", sans-serif';
const mono = 'ui-monospace, Menlo, monospace';
const ink = '#151a23';
const pine = '#0a5044';
const blue = '#183bda';

function rect(ctx: Context, x: number, y: number, w: number, h: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

function header(ctx: Context, key: WorkPage, state: PageRenderState, margin: number) {
  const chapter = book.byKey.get(key)!;
  const archive = chapter.theme === 'mint';
  const group = [...(WORK_PAGES[chapter.left] ?? []), ...(WORK_PAGES[chapter.right] ?? [])];
  const isTh = state.lang === 'th';
  const color = archive ? pine : '#fff4dc';
  ctx.save();
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;

  ctx.translate(-margin, 0);
  if (key.endsWith('Left')) {
    // A passport globe printed beside the section name.
    ctx.save();
    ctx.translate(96, 80);
    ctx.rotate(-0.32);
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.moveTo(14, 0);
    ctx.ellipse(0, 0, 14, 31, 0, 0, Math.PI * 2);
    for (const y of [-12, 12]) {
      ctx.moveTo(-28, y);
      ctx.lineTo(28, y);
    }
    ctx.stroke();
    ctx.restore();
    ctx.font = '700 57px ' + sans;
    ctx.fillText((isTh ? 'ผลงานคัดสรร ' : 'Selected Work ') + chapter.label[0].split(' ')[1], 151, 83, 580);
    ctx.font = '700 32px ' + mono;
    ctx.textAlign = 'right';
    ctx.fillText(group[0].no + ' — ' + group[group.length - 1].no, 926 + 2 * margin, 82);
  } else {
    // Per-spread passport trail, with the count tied to the reader's visit history.
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(98, 94);
    ctx.bezierCurveTo(189, 10, 332, 156, 376, 85);
    ctx.bezierCurveTo(410, 24, 277, 44, 346, 91);
    ctx.bezierCurveTo(407, 132, 499, 95, 554, 70);
    ctx.stroke();
    ctx.save();
    ctx.translate(600, 56);
    ctx.rotate(-0.36);
    ctx.fill(new Path2D('M38 0 Q36 -6 22 -6 L7 -6 -15 -34 -23 -34 -12 -6 -29 -5 -36 -15 -41 -15 -37 0 -41 15 -36 15 -29 5 -12 6 -23 34 -15 34 7 6 22 6 Q36 6 38 0'));
    ctx.restore();
    const visited = group.filter(card => state.visited.has(card.slug)).length;
    ctx.textAlign = 'right';
    ctx.font = isTh ? '600 34px ' + sans : '700 32px ' + mono;
    ctx.fillText(isTh ? 'เปิดแล้ว  ' + visited + ' / ' + group.length
      : visited + ' / ' + group.length + ' VISITED', 958 + 2 * margin, 82);
  }
  ctx.restore();
}

function artwork(ctx: Context, card: WorkCard, lookup: Lookup, pad: number, top: number, height: number) {
  const gap = 10;
  const width = (card.w - pad * 2 - gap * (card.images.length - 1)) / card.images.length;
  card.images.forEach(({ src, focusX, focusY }, i) => {
    const left = pad + i * (width + gap);
    const image = lookup(src);
    if (image) {
      const scale = Math.max(width / image.width, height / image.height);
      const sw = width / scale;
      const sh = height / scale;
      ctx.drawImage(image, (image.width - sw) * focusX, (image.height - sh) * focusY,
        sw, sh, left, top, width, height);
    } else {
      ctx.fillStyle = '#25314d';
      ctx.fillRect(left, top, width, height);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff8e7';
      ctx.font = '700 88px ' + sans;
      ctx.fillText(card.no, left + width / 2, top + height / 2);
      ctx.textAlign = 'left';
    }
  });
}

function arrow(ctx: Context, x: number, y: number, active: boolean, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ctx.fillStyle = active ? blue : color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  if (active) {
    ctx.fill();
    ctx.strokeStyle = '#fff';
  } else ctx.stroke();
  ctx.lineWidth = 5;
  ctx.stroke(new Path2D('M-12 12 L12 -12 M-11 -12 L12 -12 12 11'));
  ctx.restore();
}

function photoPrint(ctx: Context, card: WorkCard, state: PageRenderState, lookup: Lookup, archive: boolean) {
  const color = archive ? pine : '#b22d29';
  const { w, no, title, caption } = card;
  artwork(ctx, card, lookup, 16, 16, 446);
  ctx.fillStyle = color;
  ctx.font = '700 46px ' + mono;
  ctx.fillText(no, 24, 518);
  ctx.globalAlpha = 0.42;
  ctx.fillRect(100, 483, 2, 64);
  ctx.globalAlpha = 1;
  ctx.fillStyle = ink;
  ctx.font = '700 37px ' + sans;
  // Reserve the same space for an ink mark even before the first visit.
  const textWidth = w - 385;
  ctx.fillText(title, 123, 498, textWidth);
  ctx.fillStyle = '#3a4448';
  ctx.font = '500 29px ' + sans;
  ctx.fillText(caption[state.lang === 'th' ? 1 : 0], 123, 537, textWidth);
  arrow(ctx, w - 56, 516, state.hoveredId === card.id, color);
}

function collectorCard(ctx: Context, card: WorkCard, state: PageRenderState, lookup: Lookup) {
  const { w, h } = card;
  const isTh = state.lang === 'th';
  const foil = ctx.createLinearGradient(0, 90, w, h);
  for (const [i, color] of ['#f1ba68', '#fff4ca', '#f8c494', '#b1f3e7', '#faf5cb', '#e6af63'].entries()) {
    foil.addColorStop(i / 5, color);
  }
  ctx.fillStyle = foil;
  rect(ctx, 0, 0, w, h, card.radius);
  ctx.fill();
  ctx.fillStyle = '#102449';
  rect(ctx, 12, 12, w - 24, h - 24, card.radius - 9);
  ctx.fill();

  // Die-cut window around the original Supreme character illustration.
  ctx.save();
  const windowHeight = 664;
  rect(ctx, 43, 120, w - 86, windowHeight, 22);
  ctx.clip();
  artwork(ctx, card, lookup, 43, 120, windowHeight);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = ctx.fillStyle = foil;
  ctx.stroke();
  const star = new Path2D('M0 -24 Q4 -4 24 0 Q4 4 0 24 Q-4 4 -24 0 Q-4 -4 0 -24');
  ctx.save();
  ctx.translate(69, 68);
  ctx.fill(star);
  ctx.restore();
  ctx.font = '700 31px ' + mono;
  ctx.fillText("COLLECTOR’S CARD", 112, 70);
  ctx.textAlign = 'right';
  ctx.fillText('NO. ' + card.no, w - 48, 70);
  ctx.textAlign = 'left';

  ctx.font = '700 93px ' + sans;
  ctx.fillText(card.title, 48, 870, w - 230);
  ctx.fillStyle = '#f9f4df';
  ctx.font = '500 36px ' + sans;
  ctx.fillText(card.caption[isTh ? 1 : 0], 52, 957, w - 104);
  ctx.fillStyle = foil;
  ctx.fillRect(50, 1017, w - 100, 2);
  ctx.font = '700 40px ' + sans;
  ctx.fillText(isTh ? 'เปิดดูผลงาน' : 'Open case study', 52, 1090);
  arrow(ctx, w - 86, 1088, state.hoveredId === card.id, '#ffebae');
  // A small, six-point seal for the project's six character tiers.
  ctx.save();
  ctx.translate(w - 106, 870);
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 30, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.fill(star);
  ctx.restore();
}

// Keep wear fixed between redraws. A broken outer rule and a second offset
// ink impression keep the two marks readable against light and dark artwork.
function stamp(ctx: Context, card: WorkCard, entry: boolean) {
  ctx.save();
  if (entry) {
    ctx.translate(card.w / 2, card.h * 0.43);
  } else {
    if (card.featured) ctx.translate(card.w - 301, 66);
    else ctx.translate(card.w - 179, 517);
    ctx.scale(0.47, 0.47);
  }
  ctx.rotate(entry ? -0.18 : -0.11);
  if (entry || card.featured) {
    ctx.fillStyle = 'rgba(255,250,229,0.94)';
    rect(ctx, -166, -56, 332, 112, 12);
    ctx.fill();
  }
  ctx.strokeStyle = ctx.fillStyle = entry ? '#b82426' : '#08654d';
  ctx.lineWidth = 6;
  ctx.setLineDash([46, 2, 9, 1, 62, 4, 34, 1]);
  rect(ctx, -158, -48, 316, 96, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 2;
  ctx.strokeRect(-147, -37, 294, 74);
  ctx.textAlign = 'center';
  ctx.font = '700 57px ' + mono;
  const label = entry ? 'ENTRY' : 'VISITED';
  ctx.globalAlpha = 0.24;
  ctx.fillText(label, 2, 5);
  ctx.globalAlpha = 0.94;
  ctx.fillText(label, 0, 2);
  for (const x of [-133, 133]) {
    ctx.beginPath();
    ctx.arc(x, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCard(ctx: Context, card: WorkCard, state: PageRenderState, lookup: Lookup, archive: boolean) {
  const { x, y, w, h, angle, radius } = card;
  const entering = state.entrySlug === card.id;
  const raised = entering || state.hoveredId === card.id;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 - (raised ? lift : 0));
  ctx.rotate(angle);
  if (raised) ctx.scale(hoverScale, hoverScale);
  ctx.translate(-w / 2, -h / 2);

  // Soft cast shadow and a tighter contact shadow at the paper edge.
  ctx.save();
  rect(ctx, 0, 0, w, h, radius);
  ctx.fillStyle = '#fffcf3';
  ctx.shadowColor = 'rgba(33, 19, 15, .32)';
  ctx.shadowOffsetX = raised ? 10 : 5;
  ctx.shadowOffsetY = raised ? 26 : 13;
  ctx.shadowBlur = raised ? 40 : 21;
  ctx.fill();
  ctx.shadowBlur = raised ? 16 : 5;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = raised ? 9 : 4;
  ctx.fill();
  ctx.restore();

  if (card.featured) collectorCard(ctx, card, state, lookup);
  else photoPrint(ctx, card, state, lookup, archive);
  if (raised) {
    rect(ctx, -4, -4, w + 8, h + 8, radius + 4);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  if (entering || state.visited.has(card.id)) stamp(ctx, card, entering);
  ctx.restore();
}

export function drawWorkPage(
  ctx: Context, key: WorkPage, prints: WorkCard[], state: PageRenderState, lookup: Lookup,
  grain: HTMLImageElement | null,
) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const archive = book.byKey.get(key)!.theme === 'mint';
  const { a, e, f } = ctx.getTransform();
  const margin = e / a;
  const width = ctx.canvas.width / a;
  const height = ctx.canvas.height / a;
  if (archive) {
    // Fine, ruled mint ledger stock.
    ctx.fillStyle = 'rgba(17,85,65,0.16)';
    for (let y = 136; y < height - f / a; y += 44) ctx.fillRect(-margin, y, width, 2);
  }
  header(ctx, key, state, margin);
  for (const card of prints) drawCard(ctx, card, state, lookup, archive);
  const pat = grain && ctx.createPattern(grain, 'repeat');
  if (pat) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = pat;
    ctx.fillRect(-margin, -f / a, width, height);
  }
  ctx.restore();
}
