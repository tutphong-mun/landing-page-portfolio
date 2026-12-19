import { contact, education, experience, profile, skills, tools } from '../../data/site';
import { generatePassportMrz } from '../mrz';
import type { HitRegion, PageRenderState } from './textures';
import { cards } from './work-pages';

import { book } from '../../data/passport-book';

// Artwork and pointer targets share the same 1024 × 1424 print coordinates.
export type InnerPage = `${'profile' | 'experience' | 'skills' | 'contact'}${'Left' | 'Right'}`;
type Pen = CanvasRenderingContext2D;
const blue = '#183ba5';
const red = '#bf302d';
const ink = '#131f36';
const paper = '#fff9e9';
const sans = '"Space Grotesk", "IBM Plex Sans Thai", sans-serif';
const mono = 'ui-monospace, Menlo, "IBM Plex Sans Thai", monospace';
const count = (n: number) => String(n).padStart(2, '0');
const projectCount = count(cards.length);
const kit = Object.values(tools);
const mrz = generatePassportMrz();

export const STOCK: Record<InnerPage, string> = {
  profileLeft: '#d9eafa', profileRight: '#fff9ee',
  experienceLeft: '#fff2dc', experienceRight: '#fff2dc',
  skillsLeft: '#ffd552', skillsRight: '#fff6df',
  contactLeft: '#faf4e4', contactRight: '#2245ad',
};

const networks = [
  ['linkedin', 'LinkedIn'], ['behance', 'Behance'], ['github', 'GitHub'],
] as const;

export const CONTACT_REGIONS = {
  contactLeft: networks.map(([id, title], i) => ({
    id: 'link-' + id, kind: 'link' as const, href: contact[id].href,
    labelEn: 'Open ' + title + ' ↗', labelTh: 'เปิด ' + title + ' ↗',
    x: 64, y: 873 + i * 158, w: 862, h: 134,
  })),
  contactRight: [{
    id: 'copy-email', kind: 'email', labelEn: 'Copy ' + contact.email,
    labelTh: 'คัดลอก ' + contact.email, x: 98, y: 534, w: 850, h: 168,
  }],
} satisfies Record<string, HitRegion[]>;

function text(c: Pen, value: string, x: number, y: number, size: number,
  color = ink, align: CanvasTextAlign = 'left', width = 860, font = sans, weight = 700) {
  c.fillStyle = color;
  c.font = weight + ' ' + size + 'px ' + font;
  c.textAlign = align;
  c.fillText(value, x, y, width);
}

function footerBand(c: Pen, top: number, color: string) {
  const { a, e, f } = c.getTransform();
  rule(c, -e / a, top, c.canvas.width / a, color, (c.canvas.height - f) / a - top);
}

function rule(c: Pen, x: number, y: number, w: number, color: string, h = 3) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

// Fit the complete paragraph. Word boundaries in Thai don't require a space.
const thai = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('th', { granularity: 'word' }) : null;

function paragraph(c: Pen, value: string, x: number, top: number, w: number, h: number,
  size: number, weight = 500, color = ink) {
  const words = /[ก-๙]/.test(value)
    ? thai ? Array.from(thai.segment(value), part => part.segment) : Array.from(value)
    : value.split(/(\s+)/);
  let lines: string[];
  let step: number;
  do {
    c.font = weight + ' ' + size + 'px ' + sans;
    step = Math.ceil(size * 1.33);
    let line = '';
    lines = [];
    for (const part of words) {
      if (line && c.measureText(line + part).width > w && part.trim()) {
        lines.push(line.trimEnd());
        line = '';
      }
      line += part;
    }
    lines.push(line.trimEnd());
    if (lines.length * step <= h) break;
    size--;
  } while (size > 0);
  c.fillStyle = color;
  c.textAlign = 'left';
  lines.forEach((line, i) => c.fillText(line, x, top + (i + 0.5) * step, w));
}

function burst(points: number, outer: number, inner: number) {
  const path = new Path2D();
  for (let i = 0; i < points * 2; i++) {
    const a = i * Math.PI / points;
    const r = i % 2 ? inner : outer;
    path.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
  }
  path.closePath();
  return path;
}

function ring(c: Pen, radius: number, color: string, width: number) {
  c.beginPath();
  c.arc(0, 0, radius, 0, 2 * Math.PI);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function postmark(c: Pen, x: number, y: number, color: string, title: string, sub: string) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.19);
  c.globalCompositeOperation = 'multiply';
  c.globalAlpha = 0.83;
  ring(c, 118, color, 7);
  c.setLineDash([7, 5]);
  ring(c, 104, color, 3);
  c.setLineDash([]);
  text(c, title, 0, -12, 46, color, 'center', 183);
  text(c, sub, 0, 38, 26, color, 'center', 168, mono);
  c.translate(0, -68);
  c.fill(burst(5, 23, 10));
  c.restore();
}

function identity(c: Pen, th: boolean, photo: HTMLImageElement | null) {
  c.save();
  c.translate(744, 733);
  c.strokeStyle = '#204ecb20';
  c.lineWidth = 2;
  for (let i = 0; i < 56; i++) {
    c.rotate(Math.PI / 56);
    c.beginPath();
    c.ellipse(0, 0, 424, 202, 0, 0, 2 * Math.PI);
    c.stroke();
  }
  c.restore();
  rule(c, 64, 195, 524, blue, 618);
  if (photo) c.drawImage(photo, 70, 201, 512, 606);
  else text(c, 'TM', 326, 505, 170, paper, 'center');
  const facts = [
    [th ? 'ประสบการณ์' : 'EXPERIENCE', th ? '4+ ปี' : '4+ YRS'],
    [th ? 'ผลงาน' : 'CASE STUDIES', projectCount],
    [th ? 'ที่ตั้ง' : 'BASED IN', 'BKK, TH'],
  ];
  facts.forEach(([label, value], i) => {
    const y = 230 + 181 * i;
    text(c, label, 640, y, 28, blue, 'left', 288, mono);
    text(c, value, 638, y + 71, 63, ink, 'left', 288);
    rule(c, 640, y + 122, 280, '#193ca476');
  });
  postmark(c, 535, 773, red, 'BKK', 'THA');
  text(c, th ? profile.fullNameTh : profile.fullName.toUpperCase(), 64, 982, 69, blue);
  text(c, profile.role, 66, 1067, 42);
  footerBand(c, 1156, '#fffcee99');
  rule(c, 64, 1156, 860, blue, 5);
  mrz.lines.forEach((line, i) => text(c, line, 64, 1248 + i * 57, 36, ink, 'left', 875, mono));
}

function about(c: Pen, th: boolean) {
  const [intro, body] = th ? profile.aboutTh : profile.about;
  paragraph(c, intro, 98, 202, 845, 234, 56, 700, blue);
  paragraph(c, body, 98, 465, 845, 547, 38);
  postmark(c, 236, 1184, blue, 'VISUAL', 'DESIGN');
  postmark(c, 475, 1170, '#187355', 'GRAPHIC', 'DESIGN');
  c.save();
  c.translate(756, 1180);
  c.rotate(-0.135);
  const tag = new Path2D();
  tag.roundRect(-179, -124, 358, 248, 24);
  c.shadowColor = '#26180455';
  c.shadowBlur = 16;
  c.shadowOffsetY = 11;
  c.fillStyle = paper;
  c.fill(tag);
  c.shadowColor = 'transparent';
  c.clip(tag);
  rule(c, -179, -124, 358, red, 92);
  rule(c, -179, 100, 358, red, 26);
  text(c, th ? 'สวัสดี ผมชื่อ' : 'HELLO, I’M', 0, -75, 39, paper, 'center');
  text(c, th ? profile.nicknameTh : profile.nickname, 0, th ? 51 : 37, th ? 77 : 94, blue, 'center');
  c.restore();
}

function visa(c: Pen, index: number, x: number, y: number) {
  const job = experience[index];
  const color = [red, blue, '#92420c', '#006250'][index];
  c.save();
  c.translate(x, y);
  c.rotate([-0.038, 0.035, 0.032, -0.042][index]);
  c.globalCompositeOperation = 'multiply';
  c.globalAlpha = 0.9;
  c.strokeStyle = color;
  for (const inset of [0, 13]) {
    const frame = new Path2D();
    frame.roundRect(-416 + inset, -116 + inset, 832 - 2 * inset, 232 - 2 * inset,
      [22, 116, [70, 5, 70, 5], 8][index]);
    c.lineWidth = inset ? 3 : 7;
    c.setLineDash(inset ? [9, 6] : []);
    c.stroke(frame);
  }
  c.setLineDash([]);
  text(c, job.period.toUpperCase(), 0, -66, 30, color, 'center', 556, mono);
  text(c, job.company.toUpperCase(), 0, -1, 56, color, 'center', 588);
  text(c, job.title, 0, 65, 33, color, 'center', 576);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 344, 0);
    if (side < 0) {
      ring(c, 39, color, 4);
      text(c, count(index + 1), 0, 1, 34, color, 'center', 65, mono);
    } else {
      c.fill(burst([5, 8, 4, 6][index], 44, 18));
    }
    c.restore();
  }
  c.restore();
}

function historyPage(c: Pen, th: boolean, left: boolean) {
  const x = left ? 64 : 98;
  const first = left ? 0 : 2;
  for (let i = 0; i < 2; i++) {
    const job = experience[first + i];
    const y = 298 + i * 470;
    visa(c, first + i, x + 430, y);
    paragraph(c, th ? job.summaryTh : job.summary, x, y + 155, 862, 188, 35);
  }
  const ed = education[left ? 0 : 1];
  footerBand(c, 1134, '#dd9b411f');
  rule(c, x, 1134, 860, ink);
  text(c, th ? 'การศึกษา' : 'EDUCATION', x, 1181, 29, red, 'left', 400, mono);
  text(c, ed.period, x + 860, 1181, 29, ink, 'right', 400, mono);
  paragraph(c, ed.school, x, 1212, 862, 98, 36, 700);
  text(c, ed.program, x, 1342, 32, ink, 'left', 862, sans, 500);
}

function disciplines(c: Pen, th: boolean) {
  text(c, th ? 'ทักษะ' : 'Design', 60, 270, 126);
  text(c, th ? 'ออกแบบ' : 'skills', 60, 392, 126, ink, 'left', 495);
  c.save();
  c.translate(766, 337);
  c.rotate(0.17);
  const sticker = burst(15, 174, 145);
  c.strokeStyle = paper;
  c.lineJoin = 'round';
  c.lineWidth = 24;
  c.shadowColor = '#54260055';
  c.shadowBlur = 14;
  c.shadowOffsetY = 12;
  c.stroke(sticker);
  c.shadowColor = 'transparent';
  c.fillStyle = blue;
  c.fill(sticker);
  text(c, '4+', 0, -17, 128, paper, 'center');
  text(c, th ? 'ปี' : 'YEARS', 0, 73, 35, paper, 'center', 182, mono);
  c.restore();
  skills.forEach((skill, i) => {
    const top = 549 + 113 * i;
    rule(c, 64, top, 860, '#342a2080');
    text(c, count(i + 1), 65, top + 58, 32, ink, 'left', 64, mono);
    text(c, skill, 170, top + 58, 49, ink, 'left', 680);
    c.save();
    c.translate(894, top + 58);
    c.fill(burst(4 + i, 27, 12));
    c.restore();
  });
  rule(c, 64, 1340, 860, ink);
}

function postage(c: Pen) {
  const colors = ['#144cab', '#b13b0f', '#552da0', '#841e67', '#056378',
    '#bc2046', '#b54914', '#047155', '#212743'];
  const stamp = new Path2D();
  // Cut inward along the perimeter so each perforation casts its own shadow.
  stamp.moveTo(-130, -170);
  for (let x = -120; x <= 120; x += 20) stamp.arc(x, -170, 7, Math.PI, 0, true);
  stamp.lineTo(130, -170);
  for (let y = -160; y <= 160; y += 20) stamp.arc(130, y, 7, -Math.PI / 2, -Math.PI * 1.5, true);
  stamp.lineTo(130, 170);
  for (let x = 120; x >= -120; x -= 20) stamp.arc(x, 170, 7, 0, -Math.PI, true);
  stamp.lineTo(-130, 170);
  for (let y = 160; y >= -160; y -= 20) stamp.arc(-130, y, 7, Math.PI / 2, -Math.PI / 2, true);
  stamp.closePath();
  kit.forEach(({ abbr, name }, i) => {
    const color = colors[i];
    c.save();
    c.translate(234 + (i % 3) * 289, 364 + Math.floor(i / 3) * 389);
    c.rotate([-2, 1, -3, 2, -1, 2, -2, 2, -1][i] * Math.PI / 180);
    c.shadowColor = '#412c1c66';
    c.shadowBlur = 13;
    c.shadowOffsetY = 7;
    c.fillStyle = '#fffef3';
    c.fill(stamp);
    c.shadowColor = 'transparent';
    rule(c, -111, -151, 222, color, 302);
    c.save();
    c.translate(0, -19);
    for (let j = 0; j < 24; j++) {
      c.rotate(Math.PI / 24);
      c.beginPath();
      c.ellipse(0, 0, 102, 56, 0, 0, 2 * Math.PI);
      c.strokeStyle = '#ffffff42';
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
    text(c, 'THA', -97, -127, 21, paper, 'left', 76, mono);
    text(c, count(i + 1), 97, -127, 21, paper, 'right', 76, mono);
    text(c, abbr, 0, -21, 103, paper, 'center');
    text(c, name, 0, 114, 31, paper, 'center', 204);
    c.restore();
  });
}

function links(c: Pen, state: PageRenderState) {
  const th = state.lang === 'th';
  const stats = [
    [projectCount, th ? 'ผลงาน' : 'Case studies', red],
    ['4+', th ? 'ปีในสายงาน' : 'Years in design', blue],
    [count(kit.length), th ? 'เครื่องมือ' : 'Design tools', '#08634b'],
  ];
  stats.forEach(([stat, label, color], i) => {
    const y = 251 + 171 * i;
    text(c, stat, 64, y, 129, color);
    text(c, label, 920, y, 51, ink, 'right', 598);
    rule(c, 64, y + 83, 860, '#17243d4d');
  });
  text(c, th ? 'ช่องทางออนไลน์' : 'FIND ME ONLINE', 64, 795, 35, blue, 'left', 860, mono);
  CONTACT_REGIONS.contactLeft.forEach(({ id, x, y, w, h }, i) => {
    const [key, title] = networks[i];
    const active = state.hoveredId === id;
    const fg = active ? paper : blue;
    rule(c, x, y, w, active ? blue : '#d9e5f5', h);
    text(c, title, x + 26, y + 43, 45, fg);
    text(c, contact[key].label, x + 28, y + 96, 31, active ? paper : ink, 'left', 685, mono, 500);
    text(c, '↗', x + w - 65, y + h / 2, 69, fg, 'center');
  });
}

function invitation(c: Pen, state: PageRenderState) {
  const th = state.lang === 'th';
  text(c, th ? 'มาร่วมงาน' : 'LET’S WORK', 92, 259, 141, paper);
  text(c, th ? 'กันครับ' : 'TOGETHER', 92, 396, 141, paper);
  const [{ x, y, w, h, id }] = CONTACT_REGIONS.contactRight;
  const active = state.hoveredId === id;
  const status = state.copiedEmail ? (th ? 'คัดลอกแล้ว ✓' : 'Copied ✓')
    : state.copyFailed ? (th ? 'คัดลอกไม่สำเร็จ · ลองอีกครั้ง' : 'Copy failed · Try again')
    : (th ? 'คัดลอกอีเมล' : 'Copy email');
  rule(c, x, y + 9, w, '#102469', h);
  rule(c, x, y, w, active ? '#ffda61' : paper, h);
  text(c, contact.email, x + 28, y + 52, 52, ink, 'left', 758);
  text(c, status, x + 29, y + 120, 34, blue, 'left', 688);
  c.strokeStyle = blue;
  c.lineWidth = 5;
  c.strokeRect(x + w - 82, y + 92, 34, 40);
  c.strokeRect(x + w - 70, y + 80, 34, 40);

  c.save();
  c.translate(526, 1080);
  c.rotate(-0.13);
  const gold = c.createLinearGradient(-215, -140, 196, 146);
  ['#a86713', '#fff1a1', '#db9522', '#ffe689', '#b97816'].forEach((v, i) => gold.addColorStop(i / 4, v));
  c.fillStyle = gold;
  c.shadowColor = '#051534aa';
  c.shadowBlur = 21;
  c.shadowOffsetY = 16;
  c.fill(burst(48, 238, 218));
  c.shadowColor = 'transparent';
  const bronze = '#533409';
  c.save();
  for (let i = 0; i < 48; i++) {
    c.rotate(Math.PI / 24);
    rule(c, -2, -218, 4, '#83440977', 17);
  }
  c.restore();
  ring(c, 201, bronze, 4);
  c.setLineDash([3, 8]);
  ring(c, 186, bronze, 8);
  c.setLineDash([]);
  ring(c, 172, '#fff5c1', 3);
  text(c, 'BKK  /  THA', 0, -66, 31, bronze, 'center', 275, mono);
  text(c, '2026', 0, 14, 92, bronze, 'center');
  text(c, '★  ★  ★', 0, 103, 34, bronze, 'center');
  c.restore();
  text(c, th ? 'พร้อมร่วมงาน · Visual, Graphic & UI/Web' : profile.availability,
    525, 802, 39, paper, 'center', 857);
}

export function drawInnerPage(c: Pen, key: InnerPage, state: PageRenderState, photo: HTMLImageElement | null) {
  const th = state.lang === 'th';
  const left = key.endsWith('Left');
  const headings: Record<InnerPage, string> = {
    profileLeft: th ? 'ข้อมูลส่วนตัว' : 'PROFILE',
    profileRight: th ? 'รู้จักปั้น' : 'DESIGNER, STAMPED',
    experienceLeft: th ? 'ประสบการณ์ทำงาน' : 'EXPERIENCE',
    experienceRight: th ? 'ประวัติการทำงาน' : 'WORK VISAS',
    skillsLeft: th ? 'ความถนัด' : 'SPECIALTIES',
    skillsRight: th ? 'เครื่องมือออกแบบ' : 'DESIGN TOOLS',
    contactLeft: th ? 'สรุปผลงาน' : 'BY THE NUMBERS',
    contactRight: th ? 'ติดต่อ' : 'CONTACT',
  };
  const x = left ? 64 : 98;
  const color = key === 'contactRight' ? paper : key.startsWith('profile') ? blue : ink;
  c.save();
  c.textBaseline = 'middle';
  text(c, headings[key], x, 85, 56, color, 'left', 730);
  text(c, count(book.byKey.get(key)!.index), x + 860, 85, 38, color, 'right', 105, mono);
  rule(c, x, 140, 860, color, 5);
  switch (key) {
    case 'profileLeft': identity(c, th, photo); break;
    case 'profileRight': about(c, th); break;
    case 'experienceLeft':
    case 'experienceRight': historyPage(c, th, left); break;
    case 'skillsLeft': disciplines(c, th); break;
    case 'skillsRight': postage(c); break;
    case 'contactLeft': links(c, state); break;
    case 'contactRight': invitation(c, state); break;
  }
  c.restore();
}
