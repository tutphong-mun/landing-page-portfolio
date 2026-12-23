import * as T from 'three/webgpu';
import type { BookSize } from './book-size.ts';

// Code 39 narrow / wide runs for the archive identifier and its start/stop.
const runs = {
  '*': 'nwnnwnwnn',
  T: 'nnnnwnwwn',
  M: 'wnwnnnnwn',
  '0': 'nnnwwnwnn',
  '4': 'nnnwwnnnw',
};
function proof(kind: 'ticket' | 'strip') {
  const sheet = document.createElement('canvas');
  const ticket = kind === 'ticket';
  const w = (sheet.width = ticket ? 640 : 900),
    h = (sheet.height = 248);
  const c = sheet.getContext('2d')!;
  c.fillStyle = ticket ? '#ede9dc' : '#fffdf3';
  c.fillRect(0, 0, w, h);
  if (ticket) {
    let x = 35;
    c.fillStyle = '#1a1918';
    for (const char of ['*', 'T', 'M', '0', '4', '*'] as const) {
      [...runs[char]].forEach((run, i) => {
        const width = run === 'n' ? 6 : 18;
        if (i % 2 === 0) c.fillRect(x, 39, width, 124);
        x += width;
      });
      x += 6;
    }
    c.font = 'bold 39px Menlo,monospace';
    c.fillText('TM 04   2022–26', 42, 221);
    c.fillRect(w - 69, 188, 27, 27);
  } else {
    const colors = ['#00abd2', '#ed2178', '#ffd629', '#151517', '#505154', '#797a7c', '#abadb1', '#d7d7d8'];
    colors.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(34 + 104 * i, 57, 104, 145);
    });
    c.fillStyle = '#242421';
    c.fillRect(34, 35, w - 68, 3);
  }
  // The free end clears the metal lip and receives more light.
  const falloff = c.createLinearGradient(0, 0, 0, h);
  falloff.addColorStop(0, '#1814108a');
  falloff.addColorStop(0.69, '#17150f00');
  c.fillStyle = falloff;
  c.fillRect(0, 0, w, h);
  const tex = new T.CanvasTexture(sheet);
  tex.anisotropy = 8;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export function mountInserts(pivot: T.Group, size: BookSize, grain: T.Texture) {
  const maps: T.Texture[] = [];
  function slip(kind: 'ticket' | 'strip', x: number, width: number, exposed: number, angle: number) {
    // Leave room for the Contact footer even at the higher, slanted corner.
    const height = kind === 'ticket' ? 0.363 : 0.323;
    const map = proof(kind);
    maps.push(map);
    // Upper edge tucked between the last leaf and rear board. Bending
    // only the exposed stock keeps the join flat when the back turns.
    const geo = new T.PlaneGeometry(width, height, 16, 10);
    const pos = geo.attributes.position;
    const reverse = geo.clone();
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / width,
        v = 0.5 - pos.getY(i) / height;
      const curl = Math.max(0, v - 0.45);
      const z = curl * curl * (kind === 'ticket' ? 0.048 + u * 0.067 : 0.086 - u * 0.081);
      pos.setZ(i, z);
      reverse.attributes.position.setZ(i, z - 0.003);
    }
    geo.computeVertexNormals();
    reverse.computeVertexNormals();
    const face = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ map, roughness: 0.87, bumpMap: grain, bumpScale: 0.008 }),
    );
    const back = new T.Mesh(
      reverse,
      new T.MeshStandardMaterial({ side: T.BackSide, color: 0xe3ddce, roughness: 0.88 }),
    );
    face.add(back);
    face.position.set(
      x,
      -size.coverH / 2 + height / 2 - exposed,
      -size.spineThickness / 2 + size.board + 0.005,
    );
    face.rotation.z = angle;
    pivot.add(face);
  }
  slip('ticket', 0.885, 0.875, 0.26, -0.078);
  slip('strip', 2.055, 1.25, 0.204, -0.048);
  return () => maps.forEach((t) => t.dispose());
}
