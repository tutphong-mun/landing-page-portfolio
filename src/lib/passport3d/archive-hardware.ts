import * as T from 'three/webgpu';
import { charmMotion } from './archive-charm.ts';
import { formats } from '../../data/book-format.ts';
import { BEVEL, type BookSize } from './book-size.ts';
import { archiveThickness, SEG_X, SEG_Z, sheetPose, type PaperSheet3D } from './book-paper.ts';

// 1 scene unit = 50 mm. The bores in the metal meet the ring further
// inboard than those in the paper because the plates sit above the stack.
const format = formats.a5;
const depth = format.coverThickness + 2 * BEVEL;
const offset = (format.spineThickness - depth) / 2;
const radius = 0.16;
const gutter = 0.03;
export const binding = {
  stations: [1.45, 1.02, 0.59, -0.59, -1.02, -1.45],
  depth,
  offset,
  radius,
  gutter,
  wire: 0.018,
  throat: 0.024,
  bore: 0.046,
  plateX: Math.sqrt(radius ** 2 - offset ** 2) - gutter,
  paperX: radius - gutter - 0.002,
  screwInset: 0.155,
  plateWidth: 1.76,
  plateHeight: 0.254,
  plateTop: 0.13,
};

const tau = Math.PI * 2;
export function outline(width: number, height: number, r: number, inset = 0) {
  const s = new T.Shape(),
    a = inset,
    b = width - inset,
    y = height / 2 - inset;
  s.moveTo(a, -y + r);
  s.quadraticCurveTo(a, -y, a + r, -y);
  s.lineTo(b - r, -y);
  s.quadraticCurveTo(b, -y, b, -y + r);
  s.lineTo(b, y - r);
  s.quadraticCurveTo(b, y, b - r, y);
  s.lineTo(a + r, y);
  s.quadraticCurveTo(a, y, a, y - r);
  s.closePath();
  return s;
}
function punch(s: T.Shape, x: number, y: number, r: number) {
  const hole = new T.Path();
  hole.absarc(x, y, r, 0, tau, true);
  s.holes.push(hole);
}

export function faceGeometry(s: T.Shape, width: number, height: number, reverse = false) {
  const g = new T.ShapeGeometry(s, 12);
  const { position, uv } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / width;
    uv.setXY(i, reverse ? 1 - u : u, position.getY(i) / height + 0.5);
  }
  return g;
}

// The artwork caps the extrusion separately so the six holes have
// actual interior walls and the exposed metal edges catch the light.
function bevel(s: T.Shape, depth: number, lip: number, wallsOnly = false) {
  const g = new T.ExtrudeGeometry(s, {
    depth: depth - lip * 2,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: lip,
    bevelThickness: lip,
    curveSegments: 12,
  });
  if (wallsOnly) {
    const wall = g.groups[1];
    g.setDrawRange(wall.start, wall.count);
  }
  return g.translate(0, 0, lip - depth / 2);
}

function mount(parent: T.Object3D, g: T.BufferGeometry, material: T.Material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(g, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function tabEdge() {
  return bevel(outline(0.33, 0.5, 0.035), 0.012, 0.002, true);
}

export function makeHardware(
  book: T.Group,
  size: BookSize,
  envMap: T.Texture | null,
  mark: readonly string[],
) {
  const { coverW: w, coverH: h } = size;
  const { stations, wire, bore, plateX, screwInset, plateWidth, plateHeight, plateTop } = binding;
  const steel = new T.MeshStandardMaterial({
    color: 0xeae7e1,
    metalness: envMap ? 0.91 : 0.55,
    roughness: 0.21,
    envMap,
    envMapIntensity: 1.65,
  });
  const rim = new T.MeshStandardMaterial({
    color: 0x77787d,
    metalness: 0.72,
    roughness: 0.32,
    envMap,
    envMapIntensity: 1.18,
  });
  const foldMaterial = steel.clone();
  foldMaterial.color.setHex(0xbcbec5);
  foldMaterial.roughness = 0.31;
  foldMaterial.envMapIntensity = 1.1;
  const socket = new T.MeshBasicMaterial({ color: 0x252427 });

  // Each joint is a narrow groove between the curved wire ends.
  const rings = new T.InstancedMesh(
    new T.TorusGeometry(radius, wire, 18, 80, tau - 0.049),
    steel,
    stations.length,
  );
  const joins = new T.InstancedMesh(
    new T.TorusGeometry(radius, wire * 0.94, 18, 4, 0.058),
    socket,
    stations.length,
  );
  const matrix = new T.Matrix4(),
    vertical = new T.Matrix4().makeRotationX(Math.PI / 2);
  for (const [i, y] of stations.entries()) {
    const seam = 2.03;
    rings.setMatrixAt(i, matrix.makeRotationZ(seam).premultiply(vertical).setPosition(0, y, 0));
    joins.setMatrixAt(
      i,
      matrix
        .makeRotationZ(seam - 0.053)
        .premultiply(vertical)
        .setPosition(0, y, 0),
    );
  }
  book.add(rings, joins);

  // Captive split loop around the top ring. Swings under the left board
  // on opening, leaving the printed side of the spread free.
  const charm = new T.Group();
  book.add(charm);
  const loop = mount(charm, new T.TorusGeometry(0.175, 0.009, 12, 64), steel, 0, -0.148, 0);
  loop.scale.x = 0.5;
  loop.rotation.y = 0.48;
  const eye = new T.Group();
  eye.position.y = -0.348;
  charm.add(eye);
  const tag = outline(0.282, 0.543, 0.033, 0.009);
  punch(tag, 0.141, 0.2, 0.037);
  const fob = mount(
    eye,
    bevel(tag, 0.059, 0.009),
    new T.MeshPhysicalMaterial({
      color: 0x053a83,
      metalness: 0.08,
      roughness: 0.37,
      clearcoat: 0.68,
      clearcoatRoughness: 0.23,
      envMap,
      envMapIntensity: 0.56,
    }),
    -0.141,
    -0.2,
  );
  fob.userData.charm = true;
  // A polished lip around a satin blue inset catches the light as it swings.
  const inset = outline(0.248, 0.502, 0.027);
  punch(inset, 0.124, 0.2, 0.043);
  const resin = new T.MeshPhysicalMaterial({
    color: 0x003579,
    metalness: 0.14,
    roughness: 0.54,
    specularIntensity: 0.31,
    clearcoat: 0.09,
    clearcoatRoughness: 0.46,
    envMap,
    envMapIntensity: 0.4,
    side: T.DoubleSide,
  });
  for (const sign of [-1, 1]) {
    const face = mount(eye, faceGeometry(inset, 0.248, 0.502), resin, -0.124, -0.2, sign * 0.0298);
    face.userData.charm = true;
  }
  for (const sign of [-1, 1]) mount(eye, new T.TorusGeometry(0.033, 0.006, 10, 32), steel, 0, 0, sign * 0.03);
  const link = mount(charm, new T.TorusGeometry(0.05, 0.008, 10, 32), steel, 0, -0.318);
  link.rotation.y = Math.PI / 2 - 0.24;
  const swing = charmMotion();
  const orientation = new T.Quaternion();
  function placeCharm(open: number, back: number, dt: number, reduced: boolean, lift: number) {
    const movement = swing.step(book.getWorldQuaternion(orientation), dt, reduced);
    // Thread the loop around the underside as the covers turn. The weight
    // hangs outside the closed board and clears both printed pages when open.
    const frontFold = T.MathUtils.smoothstep(open, 0.1, 0.84);
    const rearFold = T.MathUtils.smoothstep(back, 0.16, 0.9);
    const a = 0.09 - frontFold * (Math.PI / 2 + 0.09) - rearFold * (Math.PI / 2 + 0.09);
    const free = 1 - frontFold + rearFold;
    const side = rearFold * 2 - 1;
    charm.position.set(-radius * Math.cos(a), stations[0], radius * Math.sin(a));
    // The mat limits downward travel when the book comes back to rest.
    const pitch = Math.min(0.205 + movement.pitch, 0.225 + lift * 0.8);
    const yaw = side * T.MathUtils.clamp(0.61 + side * movement.angle, 0.28, 1.55);
    charm.rotation.set(pitch * free, 0, yaw * free + side * 0.61 * (1 - free), 'ZXY');
    eye.rotation.x = -0.11 * free;
    eye.rotation.z = T.MathUtils.clamp(movement.lag, -0.36, 0.36) * free;
    eye.rotation.y = (movement.pitch * 0.48 + movement.lag * 0.26) * free;
    return movement.active && free > 0;
  }

  // Flush hex sockets, batched per board. The small pair sits on the raised label.
  function screws(body: T.Group, front: boolean) {
    const locations = [];
    for (const x of [screwInset, w - screwInset])
      for (const y of [-h / 2 + screwInset, h / 2 - screwInset]) locations.push([x, y, 0, 1]);
    if (front)
      for (const sign of [-1, 1])
        locations.push([
          w / 2 + sign * (plateWidth / 2 - 0.092),
          h * (0.5 - plateTop) - plateHeight / 2,
          0.021,
          0.68,
        ]);
    const head = new T.LatheGeometry(
      [
        new T.Vector2(0.039, -0.001),
        new T.Vector2(0.045, 0.004),
        new T.Vector2(0.045, 0.011),
        new T.Vector2(0.039, 0.018),
        new T.Vector2(0.026, 0.019),
        new T.Vector2(0.022, 0.017),
      ],
      24,
    ).rotateX(Math.PI / 2);
    const seat = new T.Shape();
    seat.absarc(0, 0, 0.022, 0, tau, false);
    const hex = new T.Path();
    for (let i = 0; i <= 6; i++) {
      const x = Math.cos((-i * tau) / 6) * 0.019,
        y = Math.sin((-i * tau) / 6) * 0.019;
      if (i === 0) hex.moveTo(x, y);
      else hex.lineTo(x, y);
    }
    seat.holes.push(hex);
    const recess = new T.ExtrudeGeometry(seat, { depth: 0.012, bevelEnabled: false }).translate(0, 0, 0.005);
    const parts = [
      [head, steel],
      [recess, foldMaterial],
      [new T.CircleGeometry(0.021, 6).translate(0, 0, 0.0055), socket],
      [new T.TorusGeometry(0.045, 0.0035, 8, 32).translate(0, 0, 0.002), rim],
    ] as const;
    for (const [geo, m] of parts) {
      const set = new T.InstancedMesh(geo, m, locations.length);
      locations.forEach(([x, y, z, k], i) => {
        matrix.makeScale(k, k, k);
        if (!front) matrix.makeRotationY(Math.PI);
        set.setMatrixAt(i, matrix.setPosition(x, y, (front ? 1 : -1) * (depth / 2 + z)));
      });
      body.add(set);
    }
  }

  const lip = 0.005;
  const plate = outline(w, h, size.cornerRadius - lip, lip);
  for (const y of stations) punch(plate, plateX, y, bore + lip);
  function board(body: T.Group, front: boolean, print: T.Texture | null) {
    body.position.set(gutter, 0, front ? offset : -offset);
    mount(body, bevel(plate, depth, lip, true), rim);
    // Recess the inner lip of each bore around the wire. Keep the centre
    // open so the same punched plate reads correctly from the inside.
    const lining = new T.LatheGeometry(
      [
        new T.Vector2(bore + lip, -depth / 2 + 0.001),
        new T.Vector2(binding.throat, 0),
        new T.Vector2(bore + lip, depth / 2 - 0.001),
      ],
      32,
    ).rotateX(Math.PI / 2);
    const sleeves = new T.InstancedMesh(
      lining,
      new T.MeshBasicMaterial({ color: 0x141416, side: T.DoubleSide }),
      stations.length,
    );
    stations.forEach((y, i) => sleeves.setMatrixAt(i, matrix.makeTranslation(plateX, y, 0)));
    body.add(sleeves);
    // A shallow folded return on each inner edge, no solid bar between boards.
    const fold = outline(0.019, h - 0.075, 0.003, 0.006);
    mount(body, bevel(fold, depth - 0.003, 0.006), foldMaterial, -0.009);
    screws(body, front);
    if (print) {
      const name = outline(plateWidth, plateHeight, 0.014, 0.005);
      const x = (w - plateWidth) / 2,
        y = h * (0.5 - plateTop) - plateHeight / 2;
      mount(body, bevel(name, 0.021, 0.005, true), steel, x, y, depth / 2 + 0.0105);
      mount(
        body,
        faceGeometry(name, plateWidth, plateHeight),
        new T.MeshStandardMaterial({
          map: print,
          roughness: 0.62,
          metalness: 0.34,
          envMap,
          envMapIntensity: 0.65,
        }),
        x,
        y,
        depth / 2 + 0.021,
      );
    }
    // Shallow blind bores only in the outer skin. A bevel and dark base
    // give the mark parallax without perforating the identification card.
    const outer = front ? plate.clone() : plate;
    if (front) {
      const pitch = 0.063,
        r = 0.026,
        positions: T.Vector2[] = [];
      mark.forEach((row, j) =>
        [...row].forEach((bit, i) => {
          if (bit !== '1') return;
          const x = w / 2 + (i - (row.length - 1) / 2) * pitch;
          const y = ((mark.length - 1) / 2 - j) * pitch;
          punch(outer, x, y, r);
          positions.push(new T.Vector2(x, y));
        }),
      );
      const wall = new T.LatheGeometry(
        [new T.Vector2(r + 0.0004, 0), new T.Vector2(r - 0.004, -0.003), new T.Vector2(r - 0.005, -0.014)],
        24,
      ).rotateX(Math.PI / 2);
      const floor = new T.CircleGeometry(r - 0.004, 24).translate(0, 0, -0.013);
      const bevelFinish = rim.clone();
      bevelFinish.color.setHex(0x8a8b8d);
      // The blind ends stay dark even when the lamp lines up with the face.
      const cavity = new T.MeshBasicMaterial({ color: 0x0d0e11 });
      for (const [g, m] of [
        [wall, bevelFinish],
        [floor, cavity],
      ] as const) {
        const dots = new T.InstancedMesh(g, m, positions.length);
        positions.forEach(({ x, y }, i) => dots.setMatrixAt(i, matrix.makeTranslation(x, y, depth / 2)));
        body.add(dots);
      }
    }
    return (reverse: boolean) => faceGeometry(reverse ? plate : outer, w, h, reverse);
  }
  return { board, placeCharm, fob, flick: swing.flick };
}

// The paper is thinner than the space between two grid surfaces in an
// angled view. Close the exposed edges, following the curl at the perimeter.
export function bindSheet(sheet: PaperSheet3D, size: BookSize, stock: T.Material) {
  const cols = SEG_X + 1;
  const perimeter: number[] = [];
  for (let j = 0; j < SEG_Z; j++) perimeter.push(j * cols);
  for (let i = 0; i < SEG_X; i++) perimeter.push(SEG_Z * cols + i);
  for (let j = SEG_Z; j > 0; j--) perimeter.push(j * cols + SEG_X);
  for (let i = SEG_X; i > 0; i--) perimeter.push(i);
  const geo = new T.PlaneGeometry(1, 1, perimeter.length, 1);
  // A darker cut on the underside separates individual leaves at grazing angles.
  const shade = new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3);
  const tint = sheet.index % 2 === 0 ? 0.95 : 1;
  for (let i = 0; i < shade.count; i++) {
    const side = i % (perimeter.length + 1);
    const value = (i <= perimeter.length ? 1 : 0.44) * tint * (side <= SEG_Z ? 0.76 : 1);
    shade.setXYZ(i, value, value, value);
  }
  geo.setAttribute('color', shade);
  const strip = mount(sheet.group, geo, stock);
  strip.raycast = () => {};
  geo.boundingSphere = sheet.frontGeo.boundingSphere;
  const edge = geo.attributes.position;
  const { position, normal } = sheet.frontGeo.attributes;
  let version = -1;
  const v = new T.Vector3(),
    n = new T.Vector3();
  // The ring intersects the curling sheet close to the second grid line.
  const column = (binding.paperX * SEG_X) / size.width;
  const index = Math.floor(column) + (SEG_Z / 2) * cols;
  const mix = column % 1;
  return () => {
    const p = sheetPose(sheet).progress;
    if (p > 0 && p < 1) {
      // Correct only the transient lift. Project the moving bore onto the
      // wire, blending away the small tolerance of the stack at either end.
      v.fromBufferAttribute(position, index).lerp(n.fromBufferAttribute(position, index + 1), mix);
      const arch = Math.sin(Math.PI * p);
      const x = sheet.group.position.x + v.x;
      const y = sheet.group.position.y - size.spineThickness / 2 + v.y;
      const correction = (radius / Math.hypot(x, y) - 1) * Math.min(1, arch * 4);
      sheet.group.position.x += x * correction;
      sheet.group.position.y += y * correction;
    }
    const current = (position as T.BufferAttribute).version;
    if (current === version) return;
    version = current;
    for (let i = 0; i <= perimeter.length; i++) {
      const id = perimeter[i % perimeter.length];
      v.fromBufferAttribute(position, id);
      edge.setXYZ(i, v.x, v.y, v.z);
      v.addScaledVector(n.fromBufferAttribute(normal, id), -archiveThickness(size));
      edge.setXYZ(i + perimeter.length + 1, v.x, v.y, v.z);
    }
    edge.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
