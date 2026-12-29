import * as THREE from 'three/webgpu';
import type { BookSize } from './book-size';

export const SEG_X = 40;
export const SEG_Z = 20;
const clamp = THREE.MathUtils.clamp;

export interface PaperSheet3D {
  index: number; // one-based physical sheet
  stock: 'classic' | 'archive';
  gpuBend?: boolean;
  curl: number; // signed bending load, independent of the hinge angle
  startCurl: number;
  // The free edge can still flex while the spine is braking.
  recoil: number;
  startRecoil: number;
  lastRecoil?: number;
  // Present only for hand-turned archive pages. Height runs from -1 at
  // the top to +1 at the bottom, flick is normalized along the chosen turn.
  grip?: { height: number; flick: number };
  // Subtle corner peek while hovering the outer edge of a resting sheet.
  hover?: { progress: number; curl: number; height: number };
  progress: number;
  targetProgress: number;
  startProgress: number;
  animStartTime: number;
  animDuration: number;
  lastDeformP: number;
  lastDeformOpen: number;
  lastDeformCurl: number;
  lastGripHeight?: number;
  group: THREE.Group;
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
}

export function createDeformableSheetGeometry(size: BookSize, flipBackUv: boolean): THREE.BufferGeometry {
  const { width: PAGE_W, height: PAGE_H } = size;
  const geo = new THREE.BufferGeometry();
  const cols = SEG_X + 1;
  const rows = SEG_Z + 1;
  const vCount = cols * rows;

  const positions = new Float32Array(vCount * 3);
  const normals = new Float32Array(vCount * 3);
  const uvs = new Float32Array(vCount * 2);

  for (let j = 0; j <= SEG_Z; j++) {
    const vRatio = 1 - j / SEG_Z;
    const z = -PAGE_H * 0.5 + (j / SEG_Z) * PAGE_H;
    for (let i = 0; i <= SEG_X; i++) {
      const uRatio = i / SEG_X;
      const idx = j * cols + i;
      positions[idx * 3] = uRatio * PAGE_W;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = z;
      normals[idx * 3 + 1] = flipBackUv ? -1 : 1;
      uvs[idx * 2] = flipBackUv ? 1 - uRatio : uRatio;
      uvs[idx * 2 + 1] = vRatio;
    }
  }

  const indices: number[] = [];
  for (let j = 0; j < SEG_Z; j++) {
    for (let i = 0; i < SEG_X; i++) {
      const v00 = j * cols + i;
      const v01 = (j + 1) * cols + i;
      const v10 = j * cols + (i + 1);
      const v11 = (j + 1) * cols + (i + 1);
      if (!flipBackUv) {
        indices.push(v00, v01, v10);
        indices.push(v10, v01, v11);
      } else {
        indices.push(v00, v10, v01);
        indices.push(v10, v11, v01);
      }
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  // A sheet travels to the other side of the hinge. A sphere cached from
  // its initial pose would reject ray hits near the far edge after a flip.
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.hypot(PAGE_W, PAGE_H / 2) + 0.004);
  return geo;
}

export function createPaperSheet(
  size: BookSize,
  sheetNumber: number,
  frontMat: THREE.Material,
  backMat: THREE.Material,
  stock: PaperSheet3D['stock'] = 'classic',
): PaperSheet3D {
  const group = new THREE.Group();
  const frontGeo = createDeformableSheetGeometry(size, false);
  const backGeo = createDeformableSheetGeometry(size, true);
  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  const backMesh = new THREE.Mesh(backGeo, backMat);
  group.add(frontMesh, backMesh);
  return {
    index: sheetNumber,
    stock,
    curl: 0,
    startCurl: 0,
    recoil: 0,
    startRecoil: 0,
    progress: 0,
    targetProgress: 0,
    startProgress: 0,
    animStartTime: 0,
    animDuration: 680,
    lastDeformP: Number.NaN,
    lastDeformOpen: Number.NaN,
    lastDeformCurl: Number.NaN,
    group,
    frontGeo,
    backGeo,
    frontMesh,
    backMesh,
  };
}

// Normalized step response of a damped spring. Sampling from elapsed time
// keeps the same silhouette on slow frames and after the render clock sleeps.
function flexResponse(t: number) {
  if (t <= 0) return 0;
  const decay = 7,
    frequency = 12;
  return 1 - Math.exp(-decay * t) * (Math.cos(frequency * t) + (decay / frequency) * Math.sin(frequency * t));
}

export function stepArchiveTurn(sheet: PaperSheet3D, t: number) {
  const travel = sheet.targetProgress - sheet.startProgress;
  // Spread the rotation over the whole turn. A held page already has lift
  // and can leave the hand without a second slow takeoff.
  const released = sheet.startProgress > 0 && sheet.startProgress < 1;
  const flick = sheet.grip?.flick ?? 0;
  // A bounded Hermite launch slope keeps the hinge monotone, even for a
  // hard flick, and drops to zero velocity as the sheet meets the stack.
  const slope = released ? 0.6 + 1.55 * flick : 0;
  const rotation = t * t * (3 - 2 * t) + slope * t * (1 - t) ** 2;
  sheet.progress = sheet.startProgress + travel * rotation;

  // Load the sheet, then release tension just after it crosses the spine.
  // Only curvature rebounds. The hinge never overshoots the receiving stack.
  const force = Math.sign(travel) * Math.sqrt(Math.abs(travel)) * (1 + 0.24 * flick);
  sheet.curl =
    sheet.startCurl + (force - sheet.startCurl) * flexResponse(t) - 0.81 * force * flexResponse(t - 0.51);

  // Inertia keeps the loose end up for the last part of the landing.
  // The first mode peaks after the shoulder unloads. Its shorter echo
  // vanishes with zero speed at rest, even after a short cancelled drag.
  const wave = (start: number, end: number) =>
    t <= start || t >= end ? 0 : Math.sin((Math.PI * (t - start)) / (end - start)) ** 2;
  sheet.recoil =
    sheet.startRecoil * (1 - THREE.MathUtils.smoothstep(t, 0, 0.34)) +
    force * (1 + 0.45 * flick) * (0.19 * wave(0.53, 0.86) + 0.061 * wave(0.86, 1));
}

// Shared by every row and sheet. Only the bend, tilt and binding lift vary.
export const bends = Array.from({ length: SEG_X }, (_, i) => {
  const u = (i + 0.5) / SEG_X;
  // Keep the first two columns on the rings. Past the punched margin,
  // bend the shoulder and let the free edge trail with a slight diagonal.
  const shoulder = THREE.MathUtils.smoothstep(u, 0.05, 0.29);
  const tip = THREE.MathUtils.smoothstep(u, 0.34, 0.96);
  const lip = THREE.MathUtils.smoothstep(u, 0.77, 1);
  const arc = (a: number, b: number) => Math.sin(Math.PI * clamp((u - a) / (b - a), 0, 1));
  return {
    bow: 0.53 * shoulder - 1.12 * tip - 0.18 * lip,
    sag: 0.11 * shoulder - 0.42 * tip - 0.36 * lip,
    // A short swell by the rings settles back onto the stack. A small
    // turn-up at the cut keeps the edge from looking like a flat block.
    camber: 0.105 * arc(0.05, 0.21) - 0.048 * arc(0.21, 0.57) + 0.023 * arc(0.79, 1),
    fold: 0.36 * tip,
    freeEdge: 0.2 * shoulder + 0.8 * tip,
    curve: 0.24 - 0.56 * Math.pow(u, 0.68),
    twist: 0.022 * u,
    lift: 0.075 * Math.sin(Math.PI * clamp(u / 0.38, 0, 1)),
  };
});

// Shared inputs for the CPU surface and the TSL vertex shader.
export const GRIP_CURVE = 0.21;
// The faces, moving perimeter and shader must agree on the stock gauge.
// 1 scene unit = 50 mm -> 0.005 = 0.25 mm (~220 gsm archival stock).
export function archiveThickness(size: BookSize) {
  return Math.min(0.005, size.step * 0.8);
}

export function bendPose(p: number, open: number, load: number, grip?: number, recoil = 0) {
  const arch = Math.sin(Math.PI * p);
  const curl = load * arch;
  // Limit twist separately from the spring's bow during a hard flick.
  const twistLoad = grip === undefined ? curl : clamp(curl, -0.9, 0.9);
  const binding = (1 - arch) ** 2 * open * (p < 0.5 ? 1 : -1);
  const thetaBase = Math.PI * p;
  const gravity = arch * Math.cos(thetaBase) + recoil;

  return { thetaBase, curl, twistLoad, binding, gravity };
}

// Effective deformation inputs: honours subtle hover peek only while the sheet is resting.
export function sheetPose(sheet: PaperSheet3D) {
  if (sheet.hover && sheet.progress === sheet.targetProgress && (sheet.progress === 0 || sheet.progress === 1)) {
    return {
      progress: sheet.hover.progress,
      curl: sheet.hover.curl,
      grip: sheet.stock === 'archive' ? sheet.hover.height : undefined,
      recoil: 0,
    };
  }
  return {
    progress: sheet.progress,
    curl: sheet.curl,
    grip: sheet.grip?.height,
    recoil: sheet.recoil,
  };
}

export function deformPaperSheet(
  size: BookSize,
  sheet: PaperSheet3D,
  openAmount: number,
  template?: PaperSheet3D,
) {
  const { width: PAGE_W, height: PAGE_H } = size;
  const pose = sheetPose(sheet);
  const p = clamp(pose.progress, 0, 1);
  const open = clamp(openAmount, 0, 1);
  const archive = sheet.stock === 'archive';
  const atRest = p === 0 || p === 1;
  const load = atRest ? 0 : pose.curl;
  const recoil = atRest ? 0 : pose.recoil;
  const grip = atRest ? undefined : pose.grip;

  // Geometry caching: skip expensive vertex & normal rebuild when sheet shape has not changed
  if (
    Math.abs(p - sheet.lastDeformP) < 1e-5 &&
    Math.abs(open - sheet.lastDeformOpen) < 1e-5 &&
    load === sheet.lastDeformCurl &&
    recoil === sheet.lastRecoil &&
    grip === sheet.lastGripHeight
  ) {
    return;
  }
  sheet.lastDeformP = p;
  sheet.lastDeformOpen = open;
  sheet.lastDeformCurl = load;
  sheet.lastRecoil = recoil;
  sheet.lastGripHeight = grip;

  // Resting sheets on one side have identical local coordinates. Copy the
  // first sheet of the stack, keeping independent buffers for the next turn.
  if (template) {
    const copyFace = (to: THREE.BufferGeometry, from: THREE.BufferGeometry) => {
      const { position, normal } = to.attributes;
      position.array.set(from.attributes.position.array);
      normal.array.set(from.attributes.normal.array);
      position.needsUpdate = normal.needsUpdate = true;
    };
    copyFace(sheet.frontGeo, template.frontGeo);
    copyFace(sheet.backGeo, template.backGeo);
    return;
  }

  const { thetaBase, curl, twistLoad, binding, gravity } = bendPose(p, open, load, grip, recoil);
  const du = PAGE_W / SEG_X;
  const cols = SEG_X + 1;

  const frontPos = sheet.frontGeo.attributes.position as THREE.BufferAttribute;
  const backPos = sheet.backGeo.attributes.position as THREE.BufferAttribute;

  for (let j = 0; j <= SEG_Z; j++) {
    const zNorm = j / SEG_Z - 0.5;
    // A shallow parabola peaks at the captured row. Subtract its mean
    // so top and bottom grips change the diagonal without changing travel.
    const row = 2 * zNorm;
    const lead = grip === undefined ? 0 : GRIP_CURVE * (1 / 3 - row * row + 2 * grip * row);
    const z = -PAGE_H * 0.5 + (j / SEG_Z) * PAGE_H;

    let x = 0;
    let y = 0;

    for (let i = 0; i <= SEG_X; i++) {
      const idx = j * cols + i;
      frontPos.setXYZ(idx, x, y, z);

      if (i < SEG_X) {
        const { curve, twist, lift, bow, sag, fold, freeEdge } = bends[i];
        // Integrate unit tangents so the artwork keeps its printed width.
        const diagonal = grip === undefined ? fold * zNorm : freeEdge * lead;
        const bend = archive
          ? curl * bow + twistLoad * diagonal + gravity * sag
          : curl * (curve + twist * zNorm);
        const phi = thetaBase + bend + binding * (archive ? bends[i].camber : lift);
        x += Math.cos(phi) * du;
        y += Math.sin(phi) * du;
      }
    }
  }

  if (grip !== undefined) {
    // A diagonal pull also consumes length along the height of the page.
    // Walk out from the middle row in both directions. Shorten the projected
    // Z step by the distance already travelled in XY so the print won't stretch.
    const dz = PAGE_H / SEG_Z;
    const center = (SEG_Z / 2) * cols;
    for (let row = 1; row <= SEG_Z / 2; row++) {
      for (const sign of [-1, 1]) {
        const offset = center + sign * row * cols;
        for (let col = 0; col < cols; col++) {
          const k = offset + col;
          const prev = k - sign * cols;
          const dx = frontPos.getX(k) - frontPos.getX(prev);
          const dy = frontPos.getY(k) - frontPos.getY(prev);
          const step = Math.sqrt(Math.max(0, dz * dz - dx * dx - dy * dy));
          frontPos.setZ(k, frontPos.getZ(prev) + sign * step);
        }
      }
    }
  }

  frontPos.needsUpdate = true;
  // In flight TSL shades both faces. The CPU only needs the contact
  // surface and cut-edge normals. Restore full picking at either stop.
  if (sheet.gpuBend && !atRest) {
    updateEdgeNormals(sheet.frontGeo);
    return;
  }
  sheet.frontGeo.computeVertexNormals();

  const thickness = archive ? archiveThickness(size) : 0.0032;
  const fNorm = sheet.frontGeo.attributes.normal as THREE.BufferAttribute;
  for (let k = 0; k < frontPos.count; k++) {
    const bx = frontPos.getX(k) - fNorm.getX(k) * thickness;
    const by = frontPos.getY(k) - fNorm.getY(k) * thickness;
    const bz = frontPos.getZ(k) - fNorm.getZ(k) * thickness;
    backPos.setXYZ(k, bx, by, bz);
  }
  backPos.needsUpdate = true;
  sheet.backGeo.computeVertexNormals();
}

// The edge strip reads perimeter normals from the CPU grid. Central
// differences here avoid rebuilding two full normal buffers during a drag.
function updateEdgeNormals(geometry: THREE.BufferGeometry) {
  const { position, normal } = geometry.attributes;
  const cols = SEG_X + 1;
  const across = new THREE.Vector3(),
    along = new THREE.Vector3(),
    tmp = new THREE.Vector3();
  for (let j = 0; j <= SEG_Z; j++) {
    const stride = j === 0 || j === SEG_Z ? 1 : SEG_X;
    for (let i = 0; i <= SEG_X; i += stride) {
      const k = j * cols + i;
      across
        .fromBufferAttribute(position, i === SEG_X ? k : k + 1)
        .sub(tmp.fromBufferAttribute(position, i === 0 ? k : k - 1));
      along
        .fromBufferAttribute(position, j === SEG_Z ? k : k + cols)
        .sub(tmp.fromBufferAttribute(position, j === 0 ? k : k - cols));
      along.cross(across).normalize();
      normal.setXYZ(k, along.x, along.y, along.z);
    }
  }
}

// The tab is flat stock. Sample its attachment point and tangent on the
// curved outer edge instead of rotating it separately about the spine.
export function attachSheetTab(sheet: PaperSheet3D, tag: THREE.Group, heightFraction: number) {
  const row = clamp(heightFraction, 0, 1) * SEG_Z;
  const j = Math.min(SEG_Z - 1, Math.floor(row));
  const top = j * (SEG_X + 1) + SEG_X;
  const bottom = top + SEG_X + 1;
  const mix = row - j;
  const edge = new THREE.Vector3(),
    inner = new THREE.Vector3(),
    up = new THREE.Vector3();
  const normal = new THREE.Vector3(),
    basis = new THREE.Matrix4(),
    tmp = new THREE.Vector3();
  const { position } = sheet.frontGeo.attributes;
  sheet.group.add(tag);
  return (extension: number) => {
    edge.fromBufferAttribute(position, top);
    up.copy(edge).sub(tmp.fromBufferAttribute(position, bottom)).normalize();
    edge.lerp(tmp, mix);
    inner.fromBufferAttribute(position, top - 1).lerp(tmp.fromBufferAttribute(position, bottom - 1), mix);
    const right = inner.subVectors(edge, inner).normalize();
    normal.crossVectors(right, up).normalize();
    up.crossVectors(normal, right);
    tag.quaternion.setFromRotationMatrix(basis.makeBasis(right, up, normal));
    tag.position.copy(edge).addScaledVector(right, extension);
  };
}
