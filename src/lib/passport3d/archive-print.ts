import { archiveWorks, archivePhotos as photos } from '../../data/book-design';
import { contact, experience, profile, profileTools, skills, tools } from '../../data/site';
import { projects } from '../../data/projects';
import { binding } from './archive-hardware';
import { formats } from '../../data/book-format';
import { DOTTED_T } from './passport-state';

export const reds = ['#ff958b', '#ff796d', '#fd5748', '#ed352d', '#cf2224', '#ac1521', '#831324'];
// Average RGB of each project's 3 mounted prints (dyed archival backing sheets).
const workBg = ['#4c5965', '#445754', '#665859', '#596e77', '#3c494b', '#ced7cb', '#b6b2ab'];
const W = 888,
  H = 1260,
  SCALE = 2,
  black = '#20201e',
  paper = '#f4f1e8',
  blue = '#193eee';
const DISPLAY = '"Space Grotesk", "IBM Plex Sans Thai", sans-serif';
const BODY = '"Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
const MONO = 'ui-monospace, Menlo, "IBM Plex Sans Thai", monospace';
const THAI_OR_PUNCT = /^(?:[ัิีึืุู็่้๊๋์ๆฯ]|[.,;:!?%)\]}]+)$/;
const num = (n: number) => String(n).padStart(2, '0');
export const indexY = 310,
  indexStep = 108;
export const workY = 1004;
// Fine, deterministic horizontal grain under the moving studio reflection.
function brushed(c: CanvasRenderingContext2D, colors: string[]) {
  const { width, height } = c.canvas;
  const g = c.createLinearGradient(0, 0, width, height * 0.18);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  c.fillStyle = g;
  c.fillRect(0, 0, width, height);
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < height * 28; i++) {
    c.fillStyle = i % 2 ? '#ffffff09' : '#0707090d';
    c.fillRect(random() * width - 82, random() * height, random() * 176 + 12, 0.8);
  }
}

export function nameplate() {
  const canvas = document.createElement('canvas');
  canvas.width = 1760;
  canvas.height = 254;
  const c = canvas.getContext('2d')!;
  brushed(c, ['#c2c0b9', '#eeeae0', '#cecbc4', '#dcdad4']);
  c.save();
  c.scale(2, 2);
  c.font = `700 47px ${MONO}`;
  c.fillStyle = '#292a2d';
  c.textAlign = 'center';
  c.fillText('TUTPHONG // ARCHIVE 04', 440, 81, 706);
  c.restore();
  return canvas;
}

export function ink(page: number, th: boolean, grain: HTMLCanvasElement, invalidate: () => void) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * SCALE);
  canvas.height = Math.round(H * SCALE);
  const c = canvas.getContext('2d')!;
  let live = true;
  const images: HTMLImageElement[] = [];
  const index = page / 2 - 3;
  const files =
    page === 2
      ? ['passport/profile-halftone']
      : page % 2 === 0 && photos[index]
        ? photos[index].map((s) => s + '-800')
        : [];
  // Only the mounted prints and ID sleeve have more than one finish.
  // Red carries relief, green carries roughness. No colour conversion here.
  const finish = files.length ? document.createElement('canvas') : null;
  const surface = finish?.getContext('2d');
  if (finish) {
    finish.width = canvas.width;
    finish.height = canvas.height;
  }
  function coat(x: number, y: number, w: number, h: number, height: number, roughness: number) {
    if (!surface) return;
    surface.setTransform(c.getTransform());
    surface.fillStyle = 'rgb(' + height + ',' + roughness + ',0)';
    surface.fillRect(x, y, w, h);
  }
  function rect(x: number, y: number, w: number, h: number, col: string | CanvasGradient) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function line(y: number) {
    rect(96, y, 712, 2, '#25252288');
  }
  function label(
    s: string,
    x: number,
    y: number,
    size = 24,
    color = black,
    weight = 600,
    mono = false,
    max = 718,
  ) {
    c.fillStyle = color;
    const family = mono ? MONO : weight >= 600 ? DISPLAY : BODY;
    c.font = weight + ' ' + size + 'px ' + family;
    c.fillText(s, x, y, max);
  }
  function paragraph(s: string, y: number, size: number, limit: number, weight = 400) {
    const family = weight >= 600 ? DISPLAY : BODY;
    const raw = Array.from(
      new Intl.Segmenter(th ? 'th' : 'en', { granularity: 'word' }).segment(s),
      (v) => v.segment,
    );
    const parts: string[] = [];
    for (const part of raw) {
      if (parts.length && THAI_OR_PUNCT.test(part)) parts[parts.length - 1] += part;
      else parts.push(part);
    }
    let lines: string[] = [];
    do {
      c.font = weight + ' ' + size + 'px ' + family;
      lines = [''];
      for (const word of parts) {
        if (c.measureText(lines[lines.length - 1] + word).width > 706) lines.push('');
        lines[lines.length - 1] += word;
      }
      if (lines.length * size * 1.35 <= limit || size <= 15) break;
      size--;
    } while (true);
    for (const l of lines) {
      label(l.trim(), 96, y, size, black, weight);
      y += size * 1.35;
    }
  }
  function tape(width: number, height: number) {
    // Serrated ends and a slight crease along the cut of the print.
    c.save();
    const x = -width / 2,
      y = -height / 2;
    const piece = new Path2D();
    piece.moveTo(x, y);
    for (const sign of [1, -1]) {
      const steps = Math.ceil(height / 3);
      for (let i = 0; i <= steps; i++)
        piece.lineTo(sign * (width / 2 - (i % 2) * 2.6), sign * (y + (height * i) / steps));
    }
    piece.closePath();
    c.shadowBlur = 4;
    c.shadowOffsetY = 2;
    c.shadowColor = '#251b1366';
    c.fillStyle = '#e8dcb9c2';
    c.fill(piece);
    c.shadowColor = 'transparent';
    c.clip(piece);
    c.globalCompositeOperation = 'overlay';
    c.globalAlpha = 0.75;
    c.drawImage(grain, 0, 0, width * 1.5, height * 1.5, x, y, width, height);
    c.restore();
    rect(x + 2, y, width - 4, 1.8, '#ffffff70');
    rect(x + 2, 1, width - 4, 2, '#8e774c33');
    if (surface) {
      surface.setTransform(c.getTransform());
      surface.fillStyle = '#e1d500';
      surface.fill(piece);
    }
  }

  function image(i: number, x: number, y: number, w: number, h: number, angle = 0, frame = true) {
    const im = images[i];
    if (!im?.naturalWidth) return;
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(angle);
    if (frame) {
      const x0 = -w / 2 - 8,
        y0 = -h / 2 - 8;
      c.shadowColor = '#08080bbb';
      c.shadowBlur = 28;
      c.shadowOffsetX = 7;
      c.shadowOffsetY = 14;
      rect(x0, y0 + 3, w + 16, h + 16, '#c7bfb1');
      c.shadowColor = '#0a0708a0';
      c.shadowBlur = 5;
      c.shadowOffsetX = 1.5;
      c.shadowOffsetY = 3;
      rect(x0, y0, w + 16, h + 16, '#fffdf3');
      c.shadowColor = 'transparent';
      rect(x0, y0, w + 16, 2, '#fff');
      coat(x0, y0, w + 16, h + 16, 122 + i * 28, 211);
      coat(-w / 2, -h / 2, w, h, 122 + i * 28, 142);
    }
    const scale = frame ? Math.min(w / im.width, h / im.height) : Math.max(w / im.width, h / im.height);
    c.beginPath();
    c.rect(-w / 2, -h / 2, w, h);
    c.clip();
    c.drawImage(im, (-im.width * scale) / 2, (-im.height * scale) / 2, im.width * scale, im.height * scale);
    c.restore();
  }
  function mark(x: number, y: number, r: number, color: string) {
    DOTTED_T.forEach((row, j) =>
      [...row].forEach((bit, i) => {
        if (bit === '1') {
          c.fillStyle = color;
          c.beginPath();
          c.arc(x + i * r * 2.35, y + j * r * 2.35, r, 0, 7);
          c.fill();
        }
      }),
    );
  }
  function metal() {
    brushed(c, ['#525255', '#777776', '#525256', '#38383c', '#555558']);
    // A narrow return on the brushed plate, separate from its bevel.
    rect(0, 0, W, 2.4, '#ffffff77');
    rect(0, 0, 2.3, H, '#ffffff4a');
    rect(0, H - 2, W, 2, '#05060875');
    rect(W - 2, 0, 2, H, '#05060855');
  }

  // Real 3D shadow maps handle the binding rings. Keep only subtle corner
  // screw occlusion on the outer metal boards.
  function hardwareShade() {
    const cover = page === 1 || page === 22;
    if (!cover) return;
    const { width, height, overhang } = formats.a5;
    const sx = W / (width + overhang),
      sy = H / (height + 2 * overhang);
    const { screwInset } = binding;
    c.save();
    if (page % 2 === 0) {
      c.translate(W, 0);
      c.scale(-1, 1);
    }
    const shade = (x: number, y: number, r: number) => {
      const g = c.createRadialGradient(x, y, r * 0.75, x, y, r * 1.78);
      g.addColorStop(0, '#090808bf');
      g.addColorStop(0.39, '#0c09064a');
      g.addColorStop(1, '#100d0900');
      rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r, g);
    };
    for (const x of [screwInset * sx, W - screwInset * sx])
      for (const y of [screwInset * sy, H - screwInset * sy]) shade(x + 2, y + 3, 0.047 * sx);
    c.restore();
  }
  function paint() {
    rect(0, 0, W, H, paper);
    if (page === 1 || page === 22) {
      metal();
      if (page === 1) {
        const pw = (binding.plateWidth * W) / (formats.a5.width + formats.a5.overhang);
        const ph = (binding.plateHeight * H) / (formats.a5.height + 2 * formats.a5.overhang);
        c.save();
        c.shadowColor = '#000c';
        c.shadowBlur = 10;
        c.shadowOffsetY = 6;
        c.beginPath();
        c.roundRect((W - pw) / 2, H * binding.plateTop, pw, ph, 6);
        c.fillStyle = '#1f1f23';
        c.fill();
        c.restore();
      } else {
        rect(280, 998, 328, 132, paper);
        for (let i = 0; i < 80; i++) rect(297 + i * 3.7, 1013, 1 + Math.sin(i * 37) + 1, 58, black);
        label('TM 04   /   2022–26', 303, 1110, 22, black, 600, true);
      }
      return;
    }
    const work = Math.floor(index);
    if (page === 2) {
      metal();
      c.save();
      c.translate(413, 617);
      c.rotate(-0.045);
      c.save();
      c.shadowColor = '#08080bbc';
      c.shadowOffsetX = 8;
      c.shadowOffsetY = 14;
      c.shadowBlur = 27;
      c.beginPath();
      c.roundRect(-356, -500, 712, 1000, 12);
      c.fillStyle = '#f6f5f263';
      c.fill();
      c.shadowColor = 'transparent';
      c.strokeStyle = '#ffffff98';
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.roundRect(-346, -490, 692, 980, 7);
      c.setLineDash([3, 4]);
      c.stroke();
      c.restore();
      coat(-356, -500, 712, 1000, 109, 91);
      rect(-335, -472, 672, 954, '#20212769');
      rect(-333, -475, 666, 950, paper);
      c.save();
      c.globalCompositeOperation = 'overlay';
      c.globalAlpha = 0.08;
      c.drawImage(grain, -333, -475, 666, 950);
      c.restore();
      coat(-333, -475, 666, 950, 158, 145);
      label('DESIGNER IDENTIFICATION       TP — 04', -300, -415, 22, black, 600, true);
      image(0, -300, -375, 600, 692, 0, false);
      label('Tutphong', -300, 386, 52);
      label('MUNGKALAKUL / PUN', -300, 430, 23, black, 600, true);
      for (let i = 0; i < 63; i++) rect(59 + 3.7 * i, 345, 2 + Math.sin(43 * i), 83, black);
      c.translate(0, -492);
      c.rotate(0.068);
      tape(214, 74);
      c.restore();
      return;
    }
    if (page % 2 === 0 && work >= 0 && work < 7) {
      rect(0, 0, W, H, workBg[work]);
      c.save();
      c.globalCompositeOperation = 'overlay';
      c.globalAlpha = 0.08;
      c.drawImage(grain, 0, 0, W, H);
      c.restore();
      const layouts = [
        [
          [53, 117, 590, 836, -0.07],
          [540, 164, 258, 365, 0.09],
          [505, 724, 267, 378, -0.09],
        ],
        [
          [100, 107, 591, 600, 0.04],
          [41, 700, 736, 263, -0.05],
          [425, 867, 350, 210, 0.06],
        ],
        [
          [61, 89, 705, 398, -0.04],
          [104, 426, 654, 368, 0.055],
          [62, 775, 695, 391, -0.04],
        ],
        [
          [49, 118, 572, 572, -0.08],
          [394, 593, 390, 390, 0.06],
          [87, 784, 303, 303, 0.1],
        ],
        [
          [75, 92, 668, 668, 0.02],
          [66, 761, 339, 339, -0.05],
          [442, 764, 339, 339, 0.05],
        ],
        [
          [69, 131, 666, 548, -0.055],
          [62, 702, 340, 387, 0.08],
          [431, 691, 340, 387, -0.07],
        ],
        [
          [45, 130, 739, 469, 0.04],
          [131, 577, 315, 455, -0.12],
          [413, 642, 315, 455, 0.09],
        ],
      ];
      layouts[work].forEach(([x, y, w, h, a], i) => {
        image(i, x, y, w, h, a);
        c.save();
        c.translate(x + w * 0.4, y - 8 - w * 0.1 * Math.sin(a));
        c.rotate(a + [-0.16, 0.18, -0.095][i]);
        tape(i === 0 ? 166 : 118, i === 0 ? 49 : 39);
        c.restore();
      });
      return;
    }
    // Inside back metal board (page 21): expose the matching brushed gunmetal overhang
    // around the mounted Contact sheet so left & right binder boards frame symmetrically.
    if (page === 21) {
      const { width, height, overhang } = formats.a5;
      const insetR = (overhang * W) / (width + overhang);
      const insetY = (overhang * H) / (height + 2 * overhang);
      metal();
      c.save();
      c.shadowColor = '#08080b66';
      c.shadowBlur = 10;
      c.shadowOffsetX = 2;
      c.shadowOffsetY = 3;
      rect(0, insetY, W - insetR, H - insetY * 2, paper);
      c.restore();
      c.save();
      c.beginPath();
      c.rect(0, insetY, W - insetR, H - insetY * 2);
      c.clip();
      c.globalCompositeOperation = 'overlay';
      c.globalAlpha = 0.1;
      c.drawImage(grain, 0, 0, W, H);
      c.restore();
    } else {
      // Fine cotton paper tooth strictly underneath the printed ink so typography stays crisp.
      c.save();
      c.globalCompositeOperation = 'overlay';
      c.globalAlpha = 0.1;
      c.drawImage(grain, 0, 0, W, H);
      c.restore();
    }
    const heading =
      page === 3
        ? 'PROFILE'
        : page === 4 || page === 5
          ? 'INDEX'
          : page === 20
            ? 'EXPERIENCE'
            : page === 21
              ? 'CONTACT'
              : 'PROJECT   /   ' + num(work + 1);
    label(heading, 96, 91, 23, black, 600, true);
    label('BANGKOK, TH', 637, 91, 22, black, 500, true);
    line(118);
    if (page === 3) {
      label(th ? profile.fullNameTh : 'Tutphong', 90, 262, 100);
      label(th ? 'ปั้น  /  Pun' : 'Mungkalakul', 90, 362, 100);
      label(profile.role, 96, 454, 44, blue);
      paragraph((th ? profile.aboutTh : profile.about).join(' '), 535, 31, 322);
      line(885);
      paragraph(skills.join('  ·  '), 944, 26, 79);
      label(profileTools.map((t) => tools[t].abbr).join('   /   '), 96, 1067, 34, black, 600, true);
    } else if (page === 4) {
      label('Selected', 88, 283, 116);
      label('Works', 88, 392, 116);
      mark(224, 542, 18, blue);
      label('2022   —   2026', 96, 1094, 40, black, 500, true);
    } else if (page === 5) {
      label(th ? 'สารบัญ' : 'Contents', 90, 251, 85);
      archiveWorks.forEach(([, name], i) => {
        const y = indexY + i * indexStep;
        line(y);
        rect(96, y + 28, 50, 50, reds[i]);
        label(num(i + 1), 106, y + 62, 24, i < 3 ? black : 'white', 600, true);
        label(name, 178, y + 66, 34, black, 600, false, 514);
        label(num(i * 2 + 6), 765, y + 66, 25);
      });
    } else if (page === 20) {
      label(th ? 'ประสบการณ์' : 'Experience', 92, 251, 87);
      experience.forEach((job, i) => {
        const y = 340 + 193 * i;
        line(y - 38);
        label(job.period, 96, y + 10, 23, blue, 500, true);
        label(job.company, 96, y + 70, 46);
        label(job.title, 96, y + 122, 30, black, 400);
      });
    } else if (page === 21) {
      mark(91, 215, 8, blue);
      label(th ? 'ติดต่อ' : 'Get in touch', 90, 603, 94);
      label(contact.email, 96, 705, 45, blue);
      [contact.linkedin, contact.behance, contact.github].forEach(({ label: text }, i) => {
        line(790 + i * 103);
        label(text + '  ↗', 96, 853 + i * 103, 34);
      });
    } else {
      const [slug, title] = archiveWorks[work],
        project = projects.find((p) => p.slug === slug)!;
      const about = th ? project.descriptionTh : project.description;
      paragraph(title, 263, 85, 241, 700);
      paragraph(Array.isArray(about) ? about.join(' ') : about, 532, 36, 291);
      line(826);
      label(th ? 'ขอบเขตงาน' : 'SCOPE', 96, 875, 23, black, 600, true);
      paragraph((th ? project.roleTh : project.role).join(' · '), 923, 27, 79);
      rect(96, workY, 712, 100, black);
      label(th ? 'ดูผลงานทั้งหมด' : 'VIEW FULL WORK', 127, 1066, 29, 'white', 600, true);
      label('↗', 734, 1074, 47, 'white');
    }
  }
  function draw() {
    c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    surface?.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    coat(0, 0, W, H, 59, 247);
    paint();
    if (surface) {
      surface.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      surface.save();
      surface.globalCompositeOperation = 'overlay';
      surface.globalAlpha = 0.18;
      surface.drawImage(grain, 0, 0, W, H);
      surface.restore();
    }
    hardwareShade();
  }
  draw();
  files.forEach((name, i) => {
    const im = (images[i] = new Image());
    im.onload = () => {
      if (live) {
        draw();
        invalidate();
      }
    };
    im.src = '/media/' + name + '.webp';
  });
  return {
    canvas,
    finish,
    redraw() {
      if (!live) return;
      draw();
      invalidate();
    },
    dispose() {
      live = false;
      images.forEach((im) => (im.onload = null));
    },
  };
}
