/**
 * Real 3D WebGPU (auto-fallback WebGL2) Passport Engine for Web Portfolio 3.0
 * Features:
 *  - Motion-Primitives Spring Tilt on Closed Hardcover (`tilt-spring.ts`)
 *  - Pointer-following Specular Luminous Glow + Bright Studio PBR Exposure
 *  - Real-time Pointer Drag-to-Flip (Hardcovers & Curved 3D Subdivided Pages)
 *  - Raycast Case Studies (`ENTRY`/`VISITED`), Copy Email, Social Links, EN/TH, #passport-*
 *
 * Strictly imports all Three.js symbols from 'three/webgpu'.
 */
import * as THREE from 'three/webgpu';
import { defaultFormat, formats, zoomRange, type FormatId } from '../../data/book-format';
import { BEVEL, fitBook, measureBook, type BookSize } from './book-size';
import { book } from '../../data/passport-book';
import { containsPoint, WORK_PAGES, type WorkPage } from './work-pages';
import type { CoverMaterial } from '../../data/cover-samples';
import { finishes, samples } from './cover-material';
import { createBookInspection } from './book-inspection';
import { contact } from '../../data/site';
import { createPassportSfx, type PassportSfxApi } from '../passport-sfx';
import {
  createTiltSpring,
  resetTiltSpring,
  stepTiltSpring,
} from '../tilt-spring';
import {
  createContactShadowTexture,
  createCoverPbrTextures,
  createCuttingMatTexture,
  createInnerPageTextureStore,
  createPageAlphaMap,
  createPostcardReverse,
  getCoverTheme,
  loadStickerTexture,
  PASSPORT_COVER_THEMES,
  type CoverColorId,
  type CoverThemeSpec,
  type HitRegion,
  type PageKey,
  type PageRenderState,
} from './textures';

import {
  PASSPORT_3D_SPREADS, HASH_PREFIX, parseHashSpread, loadVisitedSlugs,
  saveVisitedSlugs, loadCoverColor, saveCoverColor, type Passport3dSpreadMeta,
} from './passport-state';

export { PASSPORT_COVER_THEMES, type CoverColorId, type CoverThemeSpec };
export { PASSPORT_3D_SPREADS, type Passport3dSpreadMeta };

// Keep navigation, visit state and pointer targets in the same order as the prints.
export const PROJECT_TO_SPREAD: Record<string, number> = {};
const PROJECT_TO_PAGE_KEY: Record<string, WorkPage> = {};
for (const key of Object.keys(WORK_PAGES) as WorkPage[]) {
  for (const card of WORK_PAGES[key]!) {
    PROJECT_TO_SPREAD[card.slug] = book.byKey.get(key)!.index;
    PROJECT_TO_PAGE_KEY[card.slug] = key;
  }
}

const REGION_TO_PAGE_KEY: Record<string, PageKey> = {
  ...PROJECT_TO_PAGE_KEY,
  'copy-email': 'contactRight',
  'link-linkedin': 'contactLeft',
  'link-behance': 'contactLeft',
  'link-github': 'contactLeft',
};

export interface Passport3dCallbacks {
  onReady?: (info: { backendName: 'WebGPU' | 'WebGL2' }) => void;
  onSpreadChange?: (spread: number, meta: Passport3dSpreadMeta) => void;
  onOpenProject?: (slug: string) => void;
  onHoverChange?: (label: string | null) => void;
  onEmailCopied?: () => void;
  onEmailCopyFailed?: () => void;
}

export interface Passport3dController {
  goToSpread(index: number, instant?: boolean): void;
  next(): void;
  prev(): void;
  setDarkMode(isDark: boolean): Promise<void>;
  setLang(lang: 'en' | 'th'): void;
  setCoverColor(colorId: CoverColorId): CoverThemeSpec;
  previewCover(material: CoverMaterial): void;
  getCoverColor(): CoverColorId;
  markVisited(slug: string): void;
  goToProjectSpread(slug: string): void;
  clearEntryStamp(): void;
  triggerProject(slug: string): void;
  triggerCopyEmail(): void;
  setKeyboardFocus(regionId: string | null): void;
  getSpread(): number;
  setZoom(percent: number): void;
  sfx: PassportSfxApi;
  destroy(): void;
}

const SEG_X = 40;
const SEG_Z = 20;
const MAX_SPREAD = book.navigation.length - 1;
// ~60 FPS cap on 120Hz ProMotion displays without dropping frames on 60Hz screens
const MIN_FRAME_INTERVAL_MS = 14.5;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function createCoverBoardGeometry(
  size: BookSize,
  isFront: boolean,
): THREE.ExtrudeGeometry {
  const { coverW: w, coverH: h, coverThickness: thick, cornerRadius: rOuter } = size;
  const rSpine = 0.024;
  const halfH = h / 2;

  const shape = new THREE.Shape();
  shape.moveTo(0, halfH - rSpine);
  shape.quadraticCurveTo(0, halfH, rSpine, halfH);
  shape.lineTo(w - rOuter, halfH);
  shape.quadraticCurveTo(w, halfH, w, halfH - rOuter);
  shape.lineTo(w, -halfH + rOuter);
  shape.quadraticCurveTo(w, -halfH, w - rOuter, -halfH);
  shape.lineTo(rSpine, -halfH);
  shape.quadraticCurveTo(0, -halfH, 0, -halfH + rSpine);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 2,
    curveSegments: 16,
  });

  geo.rotateX(-Math.PI / 2);
  geo.translate(0, BEVEL, 0);
  geo.computeVertexNormals();

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const ny = norm.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    if (Math.abs(ny) > 0.9999) {
      const uRaw = clamp(x / w, 0, 1);
      const u = isFront ? uRaw : 1 - uRaw;
      const v = clamp(0.5 - z / h, 0, 1);
      uv.setXY(i, u, v);
    } else {
      const run = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? (z + halfH) / h : x / w;
      const depth = clamp(pos.getY(i) / size.board, 0, 1);
      uv.setXY(i, clamp(run, 0, 1), isFront ? depth : 1 - depth);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

interface PaperSheet3D {
  index: number; // one-based physical sheet
  dirHint: number;
  progress: number;
  targetProgress: number;
  startProgress: number;
  animStartTime: number;
  animDuration: number;
  lastDeformP: number;
  lastDeformOpen: number;
  lastDeformDir: number;
  group: THREE.Group;
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
}

function createDeformableSheetGeometry(size: BookSize, flipBackUv: boolean): THREE.BufferGeometry {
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

// Join the exposed page to its endpaper along three edges. Sample the
// resting gutter from the sheet itself and match createPageAlphaMap's corners.
function createStackEdge(size: BookSize, left: boolean) {
  const { width: PAGE_W, height: PAGE_H, cornerRadius: radius } = size;
  const outline: Array<[number, number, number]> = [];
  for (let i = 0; i <= SEG_X / 2; i++) {
    outline.push([i * PAGE_W / SEG_X, -PAGE_H / 2, i]);
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j <= 12; j++) {
      const angle = (side < 0 ? j - 12 : j) * Math.PI / 24;
      outline.push([
        PAGE_W - radius + radius * Math.cos(angle),
        side * (PAGE_H / 2 - radius) + radius * Math.sin(angle),
        SEG_X,
      ]);
    }
  }
  for (let i = SEG_X / 2; i >= 0; i--) {
    outline.push([i * PAGE_W / SEG_X, PAGE_H / 2, i]);
  }

  const geometry = new THREE.PlaneGeometry(1, 1, outline.length - 1);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color: '#f5ebd8', emissive: '#716550', roughness: 0.92, side: THREE.DoubleSide,
  }));
  mesh.scale.x = left ? -1 : 1;
  mesh.visible = false;
  mesh.raycast = () => {};
  let cachedSheet: PaperSheet3D | undefined;
  let cachedClosed = false;

  function update(sheet: PaperSheet3D | undefined, closed: boolean, bottom: number, top: number) {
    // A single spread has only two endpapers, but still needs a closed edge.
    mesh.visible = closed || !!sheet;
    if (!mesh.visible || (cachedSheet === sheet && cachedClosed === closed)) return;
    cachedSheet = sheet;
    cachedClosed = closed;
    const surface = sheet && (left ? sheet.backGeo : sheet.frontGeo).attributes.position;
    const pos = geometry.attributes.position;
    outline.forEach(([x, z, column], i) => {
      const y = closed || !surface || !sheet ? top : sheet.group.position.y + surface.getY(column);
      const edgeX = surface ? x + Math.abs(surface.getX(column)) - column * PAGE_W / SEG_X : x;
      pos.setXYZ(i, edgeX, y, z);
      pos.setXYZ(i + outline.length, x, bottom, z);
    });
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  return { mesh, update };
}

// Shared by every row and sheet. Only the bend, tilt and binding lift vary.
const bends = Array.from({ length: SEG_X }, (_, i) => {
  const u = (i + 0.5) / SEG_X;
  return {
    curve: 0.24 - 0.56 * Math.pow(u, 0.68),
    twist: 0.022 * u,
    lift: 0.075 * Math.sin(Math.PI * clamp(u / 0.38, 0, 1)),
  };
});

function deformPaperSheet(size: BookSize, sheet: PaperSheet3D, openAmount: number, template?: PaperSheet3D) {
  const { width: PAGE_W, height: PAGE_H } = size;
  const p = clamp(sheet.progress, 0, 1);
  const open = clamp(openAmount, 0, 1);
  const dirSign = sheet.dirHint >= 0 ? 1 : -1;

  // Geometry caching: skip expensive vertex & normal rebuild when sheet shape has not changed
  if (
    Math.abs(p - sheet.lastDeformP) < 1e-5 &&
    Math.abs(open - sheet.lastDeformOpen) < 1e-5 &&
    dirSign === sheet.lastDeformDir
  ) {
    return;
  }
  sheet.lastDeformP = p;
  sheet.lastDeformOpen = open;
  sheet.lastDeformDir = dirSign;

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

  const arch = Math.sin(Math.PI * p);
  const curl = dirSign * arch;
  const binding = (1 - arch) ** 2 * open * (p < 0.5 ? 1 : -1);
  const du = PAGE_W / SEG_X;
  const cols = SEG_X + 1;
  const thetaBase = Math.PI * p;

  const frontPos = sheet.frontGeo.attributes.position as THREE.BufferAttribute;
  const backPos = sheet.backGeo.attributes.position as THREE.BufferAttribute;

  for (let j = 0; j <= SEG_Z; j++) {
    const zNorm = j / SEG_Z - 0.5;
    const z = -PAGE_H * 0.5 + (j / SEG_Z) * PAGE_H;

    let x = 0;
    let y = 0;

    for (let i = 0; i <= SEG_X; i++) {
      const idx = j * cols + i;
      frontPos.setXYZ(idx, x, y, z);

      if (i < SEG_X) {
        const { curve, twist, lift } = bends[i];
        const phi = thetaBase + curl * (curve + twist * zNorm) + binding * lift;
        x += Math.cos(phi) * du;
        y += Math.sin(phi) * du;
      }
    }
  }

  frontPos.needsUpdate = true;
  sheet.frontGeo.computeVertexNormals();

  const fNorm = sheet.frontGeo.attributes.normal as THREE.BufferAttribute;
  for (let k = 0; k < frontPos.count; k++) {
    const bx = frontPos.getX(k) - fNorm.getX(k) * 0.0032;
    const by = frontPos.getY(k) - fNorm.getY(k) * 0.0032;
    const bz = frontPos.getZ(k) - fNorm.getZ(k) * 0.0032;
    backPos.setXYZ(k, bx, by, bz);
  }
  backPos.needsUpdate = true;
  sheet.backGeo.computeVertexNormals();
}

function createStudioEnvironment(renderer: THREE.WebGPURenderer): THREE.RenderTarget | null {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();

    // Neutral low-key studio room so leather darks stay deep while metallic foil reflects softboxes
    const roomGeo = new THREE.BoxGeometry(20, 14, 20);
    const roomMat = new THREE.MeshBasicMaterial({ color: '#1b2128', side: THREE.BackSide });
    envScene.add(new THREE.Mesh(roomGeo, roomMat));

    // Primary overhead warm studio softbox (catches specular glint across foil when tilting)
    const keyPanelGeo = new THREE.PlaneGeometry(8, 5);
    const keyPanelMat = new THREE.MeshBasicMaterial({ color: '#fff7ea', side: THREE.DoubleSide });
    const keyPanel = new THREE.Mesh(keyPanelGeo, keyPanelMat);
    keyPanel.position.set(-4.5, 6.2, 3.8);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    // Cool architectural window fill strip for crisp diagonal brushed-foil gradient
    const fillPanelGeo = new THREE.PlaneGeometry(6, 8);
    const fillPanelMat = new THREE.MeshBasicMaterial({ color: '#dceaff', side: THREE.DoubleSide });
    const fillPanel = new THREE.Mesh(fillPanelGeo, fillPanelMat);
    fillPanel.position.set(6.5, 4.2, -2.6);
    fillPanel.lookAt(0, 0, 0);
    envScene.add(fillPanel);

    // Subtle warm bounce card for brass/gold foil depth
    const bounceGeo = new THREE.PlaneGeometry(5, 3);
    const bounceMat = new THREE.MeshBasicMaterial({ color: '#ffdfae', side: THREE.DoubleSide });
    const bounce = new THREE.Mesh(bounceGeo, bounceMat);
    bounce.position.set(2.2, 2.6, 6.2);
    bounce.lookAt(0, 0, 0);
    envScene.add(bounce);

    // A silk strip just off the camera axis keeps the foil reflective at rest.
    // It is baked into the existing environment, with no animated light pass.
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.6), fillPanelMat);
    strip.position.set(0.3, 6.5, -1.2);
    strip.lookAt(0, 0, 0);
    strip.rotateZ(-0.52);
    envScene.add(strip);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    strip.geometry.dispose();
    roomGeo.dispose();
    roomMat.dispose();
    keyPanelGeo.dispose();
    keyPanelMat.dispose();
    fillPanelGeo.dispose();
    fillPanelMat.dispose();
    bounceGeo.dispose();
    bounceMat.dispose();
    return envRT;
  } catch {
    return null;
  }
}

// Three r183 starts an internal RAF in init(), even with setAnimationLoop(null).
// Keep Three's own node clock running during motion only. The private adapter
// is optional: if the engine changes, leave the default clock alone.
function demandClock(renderer: THREE.WebGPURenderer) {
  const clock = renderer['_animation'];
  if (THREE.REVISION !== '183' || typeof clock?.stop !== 'function' ||
      typeof clock.start !== 'function' || renderer.getAnimationLoop() !== null) return;
  let running = true;
  return (active: boolean) => {
    if (active === running) return;
    if (active) clock.start();
    else clock.stop();
    running = active;
  };
}

export async function mountPassportScene3D(
  host: HTMLElement,
  callbacks: Passport3dCallbacks = {},
  sfx = createPassportSfx(),
  format: FormatId = defaultFormat,
  preview?: CoverMaterial,
): Promise<Passport3dController> {
  const size = measureBook(formats[format], book.sheets.length);
  const {
    width: PAGE_W, height: PAGE_H, coverW: COVER_W, coverH: COVER_H,
    board: BOARD_TOTAL_THICK, stackTop: BOOK_STACK_TOP, step: SHEET_STEP_Y, base: PAPER_BASE_Y,
  } = size;
  let fit = 1;
  let toolbarSlope = 0;
  let zoom = 1;
  let targetZoom = 1;
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerMq = window.matchMedia('(pointer: fine)');

  /* ── 1. Initialize WebGPURenderer (low-power preference, automatic WebGL2 fallback) ── */
  let renderer: THREE.WebGPURenderer;
  try {
    renderer = new THREE.WebGPURenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'low-power',
    });
    await renderer.init();
  } catch {
    renderer = new THREE.WebGPURenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'low-power',
      forceWebGL: true,
    });
    await renderer.init();
  }

  const setClockActive = demandClock(renderer);
  setClockActive?.(false);
  const backend = renderer.backend as unknown as { isWebGPUBackend?: boolean };
  const backendName: 'WebGPU' | 'WebGL2' = backend?.isWebGPUBackend ? 'WebGPU' : 'WebGL2';

  const isDarkInit = document.documentElement.dataset.theme === 'dark';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isDarkInit ? 0.96 : 1.02;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.cursor = 'grab';

  const maxAniso = Math.min(8, renderer.getMaxAnisotropy?.() ?? 4);

  /* ── 2. Scene, Studio PMREM Environment, Camera & Lean Shadow Pipeline ── */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(isDarkInit ? '#08120e' : '#1b472d');

  // Baked once at startup (0 extra per-frame GPU cost) for real metallic foil specular reflections
  const envRT = createStudioEnvironment(renderer);
  if (envRT) {
    scene.environment = envRT.texture;
    scene.environmentIntensity = isDarkInit ? 0.55 : 0.85;
  }

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

  const updateCameraFit = (w: number, h: number) => {
    const aspect = Math.max(0.4, w / Math.max(1, h));
    camera.aspect = aspect;
    const targetHalfW = 4.15;
    const targetHalfH = 2.85;
    const vFovRad = (camera.fov * Math.PI) / 180;
    const distH = targetHalfH / Math.tan(vFovRad * 0.5);
    const distW = targetHalfW / (Math.tan(vFovRad * 0.5) * aspect);
    const dist = Math.max(distH, distW, 9.6);
    camera.position.set(0, dist * 0.992, dist * 0.125);
    camera.lookAt(0, 0.12, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // The postcard can peek out as far as the lower edge of the toolbar.
    const topRay = new THREE.Vector3(0, 1 - 132 / h, 0).unproject(camera).sub(camera.position);
    toolbarSlope = topRay.z / topRay.y;
    const viewH = 2 * dist * Math.tan(vFovRad * 0.5);
    fit = fitBook(size, viewH * aspect, viewH, h, zoomRange.max / 100);
  };

  // Controlled ambient fill preserves deep shadows & crisp pebbled leather relief without harsh black page slabs
  const hemiLight = new THREE.HemisphereLight('#f2f6ff', '#163824', isDarkInit ? 0.26 : 0.48);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff6e5', isDarkInit ? 1.25 : 2.35);
  keyLight.position.set(-3.4, 13.5, 2.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 3;
  // On-demand shadow caching (matching Google AI Studio): skip shadow pass on texture-only redraws
  keyLight.shadow.autoUpdate = false;
  keyLight.shadow.needsUpdate = true;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.camera.left = -6.2;
  keyLight.shadow.camera.right = 6.2;
  keyLight.shadow.camera.top = 5.2;
  keyLight.shadow.camera.bottom = -5.2;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.024;
  scene.add(keyLight);

  // Subtle edge rim kicker without flattening the shadow side
  const rimLight = new THREE.DirectionalLight('#d4e4ff', isDarkInit ? 0.4 : 0.5);
  rimLight.position.set(6.8, 4.8, -5.0);
  scene.add(rimLight);

  const lampLight = new THREE.SpotLight('#ffd08a', isDarkInit ? 56 : 0, 26, Math.PI * 0.28, 0.58, 1.4);
  lampLight.position.set(0, 9.5, 0.8);
  lampLight.target.position.set(0, 0, 0);
  scene.add(lampLight, lampLight.target);

  /* ── 3. Interactive State + Stateful Textures ── */
  const visitedSlugs = loadVisitedSlugs();
  let currentCoverColor: CoverColorId = preview ? 'cobalt' : loadCoverColor();
  const renderState: PageRenderState = {
    lang: document.documentElement.dataset.lang === 'th' ? 'th' : 'en',
    visited: visitedSlugs,
    hoveredId: null,
    entrySlug: null,
    copiedEmail: false,
  };

  const [mat, coverPbr, pageStore, postcardTex, craftStickerTex] = await Promise.all([
    createCuttingMatTexture(isDarkInit, maxAniso),
    createCoverPbrTextures(size, currentCoverColor, maxAniso, preview),
    createInnerPageTextureStore(size, renderer, renderState, maxAniso),
    loadStickerTexture('/media/passport/postcard-bangkok.webp', maxAniso),
    loadStickerTexture('/media/passport/sticker-bkk-craft.webp', maxAniso),
  ]);
  const pageAlphaRight = createPageAlphaMap(size, 'right');
  const pageAlphaLeft = createPageAlphaMap(size, 'left');
  const contactShadowTex = createContactShadowTexture();

  /* ── 4. Cutting Mat Floor Mesh + Grounded Contact Shadow ── */
  const matGeo = new THREE.PlaneGeometry(24, 15);
  matGeo.rotateX(-Math.PI / 2);
  const matMaterial = new THREE.MeshStandardMaterial({
    map: mat.texture,
    roughness: 0.92,
    metalness: 0.01,
    envMapIntensity: 0.2,
  });
  const matMesh = new THREE.Mesh(matGeo, matMaterial);
  matMesh.position.y = 0;
  matMesh.receiveShadow = true;
  scene.add(matMesh);

  const contactShadowGeo = new THREE.PlaneGeometry(COVER_W * 1.48, COVER_H * 1.24);
  contactShadowGeo.rotateX(-Math.PI / 2);
  let shadowOpacity = isDarkInit ? 0.82 : 0.72;
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: shadowOpacity,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadowMesh.position.set(0.08, 0.002, 0.08);
  const scaleGroup = new THREE.Group();
  scene.add(scaleGroup);

  /* ── 5. Extruded 3D Hardcover Passport Assembly (`tiltGroup -> bookPivot -> bookGroup`) ── */
  const tiltGroup = new THREE.Group();
  const bookPivot = new THREE.Group();
  const bookGroup = new THREE.Group();
  bookPivot.add(bookGroup);
  tiltGroup.add(bookPivot);
  const inspection = createBookInspection(camera, size.spineThickness);
  inspection.pivot.add(tiltGroup);
  scaleGroup.add(inspection.pivot, contactShadowMesh);

  const sideRimMat = new THREE.MeshStandardMaterial({ map: coverPbr.rimMap });

  const frontCoverPivot = new THREE.Group();
  frontCoverPivot.position.set(0, BOOK_STACK_TOP, 0);
  bookGroup.add(frontCoverPivot);

  const frontBoardGeo = createCoverBoardGeometry(size, true);
  const frontFaceMat = new THREE.MeshStandardMaterial({
    map: coverPbr.frontMap,
    bumpMap: coverPbr.frontBump,
    metalnessMap: coverPbr.frontMetalness,
    roughnessMap: coverPbr.frontRoughness,
  });
  const frontBoardMesh = new THREE.Mesh(frontBoardGeo, [frontFaceMat, sideRimMat]);
  frontBoardMesh.castShadow = true;
  frontBoardMesh.receiveShadow = true;
  frontCoverPivot.add(frontBoardMesh);

  const endpaperLeftGeo = createDeformableSheetGeometry(size, true);
  const endpaperLeftMat = new THREE.MeshStandardMaterial({
    alphaMap: pageAlphaLeft,
    alphaTest: 0.5,
    roughness: 0.88,
    metalness: 0.01,
    envMapIntensity: 0.22,
  });
  pageStore.bind(book.keys[0], endpaperLeftMat);
  const endpaperLeftMesh = new THREE.Mesh(endpaperLeftGeo, endpaperLeftMat);
  endpaperLeftMesh.position.set(0, -0.002, 0);
  endpaperLeftMesh.receiveShadow = true;
  endpaperLeftMesh.userData.pageKey = book.keys[0] satisfies PageKey;
  frontCoverPivot.add(endpaperLeftMesh);

  const backCoverPivot = new THREE.Group();
  backCoverPivot.position.set(0, 0.004, 0);
  bookGroup.add(backCoverPivot);

  const backBoardGeo = createCoverBoardGeometry(size, false);
  const backFaceMat = new THREE.MeshStandardMaterial({
    map: coverPbr.backMap,
    bumpMap: coverPbr.backBump,
  });
  const backBoardMesh = new THREE.Mesh(backBoardGeo, [backFaceMat, sideRimMat]);
  backBoardMesh.castShadow = true;
  backBoardMesh.receiveShadow = true;
  backCoverPivot.add(backBoardMesh);

  const endpaperRightGeo = createDeformableSheetGeometry(size, false);
  const endpaperRightMat = new THREE.MeshStandardMaterial({
    alphaMap: pageAlphaRight,
    alphaTest: 0.5,
    roughness: 0.88,
    metalness: 0.01,
    envMapIntensity: 0.22,
  });
  const lastKey = book.keys[book.keys.length - 1];
  pageStore.bind(lastKey, endpaperRightMat);
  const endpaperRightMesh = new THREE.Mesh(endpaperRightGeo, endpaperRightMat);
  // Both inserts live in the back cover pocket, below the printed Contact page.
  const insertY = BOARD_TOTAL_THICK + 0.002;
  endpaperRightMesh.position.set(0, insertY + 0.002, 0);
  endpaperRightMesh.receiveShadow = true;
  endpaperRightMesh.userData.pageKey = lastKey;
  backCoverPivot.add(endpaperRightMesh);

  // Round the leather wrap across the thickness of the book. A superellipse
  // keeps the shoulders broad enough to meet both boards as the spine flattens.
  const spineRadius = 0.038 + size.spineThickness * 0.1;
  const spineGeo = new THREE.CylinderGeometry(1, 1, COVER_H, 32);
  spineGeo.rotateX(Math.PI / 2);
  const spinePos = spineGeo.attributes.position;
  const shoulder = (n: number) => Math.sign(n) * Math.sqrt(Math.abs(n));
  for (let i = 0; i < spinePos.count; i++) {
    spinePos.setX(i, shoulder(spinePos.getX(i)) * spineRadius);
    spinePos.setY(i, shoulder(spinePos.getY(i)) * (BOOK_STACK_TOP + BOARD_TOTAL_THICK) / 2);
  }
  spineGeo.computeVertexNormals();
  const spineMat = new THREE.MeshStandardMaterial({
    map: coverPbr.spineMap,
    bumpMap: coverPbr.spineBump,
  });

  function applyFinish(material: CoverMaterial, color: CoverColorId) {
    const finish = finishes[material];
    Object.assign(frontFaceMat, finish.front);
    Object.assign(backFaceMat, finish.back);
    Object.assign(spineMat, finish.back);
    if (material === 'passport') spineMat.bumpScale = 0.04;
    Object.assign(sideRimMat, finish.rim);
    sideRimMat.color.set(material === 'passport' ? getCoverTheme(color).rimHex : samples[material].rim);
  }
  applyFinish(preview ?? 'passport', currentCoverColor);

  const spineMesh = new THREE.Mesh(spineGeo, spineMat);
  spineMesh.position.set(-0.045, (BOOK_STACK_TOP + BOARD_TOTAL_THICK) * 0.5, 0);
  spineMesh.castShadow = true;
  spineMesh.receiveShadow = true;
  bookGroup.add(spineMesh);

  /* ── 5b. Center Saddle-Stitch Binding Staples ("mag เย็บ") + Top/Bottom Headband Tabs ── */
  const bindingStaplesGroup = new THREE.Group();
  const stapleMetalMat = new THREE.MeshStandardMaterial({
    color: '#dfe5f0',
    roughness: 0.22,
    metalness: 0.78,
    envMapIntensity: 1.25,
  });
  const stapleHoleMat = new THREE.MeshBasicMaterial({ color: '#1a1e28' });
  const stapleGeo = new THREE.BoxGeometry(0.022, 0.01, 0.33);
  const holeGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.006, 10);

  [-0.34, -0.17, 0, 0.17, 0.34].forEach((zRatio) => {
    const zPos = zRatio * PAGE_H;
    const wire = new THREE.Mesh(stapleGeo, stapleMetalMat);
    wire.position.set(0, 0.004, zPos);
    bindingStaplesGroup.add(wire);

    const holeTop = new THREE.Mesh(holeGeo, stapleHoleMat);
    holeTop.position.set(0, 0.001, zPos - 0.168);
    const holeBot = new THREE.Mesh(holeGeo, stapleHoleMat);
    holeBot.position.set(0, 0.001, zPos + 0.168);
    bindingStaplesGroup.add(holeTop, holeBot);
  });

  // Subtle woven headband cloth tabs peeking at top & bottom center seam
  const headbandMat = new THREE.MeshStandardMaterial({
    color: '#e8edf5',
    roughness: 0.72,
    metalness: 0.04,
  });
  const bandHeight = size.paper + 0.018;
  const headbandGeo = new THREE.BoxGeometry(0.095, bandHeight, 0.055);
  const topTab = new THREE.Mesh(headbandGeo, headbandMat);
  topTab.position.set(0, 0.004 - bandHeight / 2, -PAGE_H * 0.5 - 0.012);
  const botTab = new THREE.Mesh(headbandGeo, headbandMat);
  botTab.position.set(0, 0.004 - bandHeight / 2, PAGE_H * 0.5 + 0.012);
  bindingStaplesGroup.add(topTab, botTab);

  bindingStaplesGroup.position.set(0, PAPER_BASE_Y + book.sheets.length * SHEET_STEP_Y + 0.006, 0);
  bindingStaplesGroup.visible = false;
  bookGroup.add(bindingStaplesGroup);

  let postcardMesh: THREE.Mesh | undefined;
  const postcardReverse = postcardTex ? createPostcardReverse() : null;
  if (postcardTex && postcardReverse) {
    const pcGeo = new THREE.PlaneGeometry(1.16, 1.58);
    pcGeo.rotateX(-Math.PI / 2);
    const pcMat = new THREE.MeshStandardMaterial({
      map: postcardTex,
      roughness: 0.78,
      metalness: 0.02,
      shadowSide: THREE.DoubleSide,
    });
    postcardMesh = new THREE.Mesh(pcGeo, pcMat);
    const reverse = new THREE.Mesh(pcGeo, new THREE.MeshStandardMaterial({
      map: postcardReverse,
      side: THREE.BackSide,
      roughness: 0.92,
    }));
    reverse.receiveShadow = true;
    postcardMesh.add(reverse);
    postcardMesh.position.set(PAGE_W * 0.34, insertY, 0);
    postcardMesh.rotation.y = 0.065;
    postcardMesh.castShadow = true;
    postcardMesh.receiveShadow = true;
    backCoverPivot.add(postcardMesh);
  }

  if (craftStickerTex) {
    const stGeo = new THREE.PlaneGeometry(0.95, 0.95);
    stGeo.rotateX(-Math.PI / 2);
    const stMat = new THREE.MeshStandardMaterial({
      map: craftStickerTex,
      alphaTest: 0.15,
      transparent: false,
      roughness: 0.42,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const stickerMesh = new THREE.Mesh(stGeo, stMat);
    stickerMesh.position.set(PAGE_W - 0.16, insertY, 0.12);
    stickerMesh.rotation.y = -0.14;
    stickerMesh.castShadow = true;
    backCoverPivot.add(stickerMesh);
  }

  // The first and last prints are glued to the boards.
  const paperSheets: PaperSheet3D[] = book.sheets.map(([frontKey, backKey], idx) => {
    const sheetNumber = idx + 1;
    const group = new THREE.Group();
    const frontGeo = createDeformableSheetGeometry(size, false);
    const backGeo = createDeformableSheetGeometry(size, true);

    const frontMat = new THREE.MeshStandardMaterial({
      alphaMap: pageAlphaRight,
      alphaTest: 0.5,
      roughness: 0.86,
      metalness: 0.01,
      envMapIntensity: 0.22,
    });
    const backMat = new THREE.MeshStandardMaterial({
      alphaMap: pageAlphaLeft,
      alphaTest: 0.5,
      roughness: 0.86,
      metalness: 0.01,
      envMapIntensity: 0.22,
    });

    pageStore.bind(frontKey, frontMat);
    pageStore.bind(backKey, backMat);
    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.castShadow = true;
    frontMesh.receiveShadow = true;
    frontMesh.userData.pageKey = frontKey;

    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    backMesh.userData.pageKey = backKey;

    group.add(frontMesh, backMesh);
    bookGroup.add(group);

    return {
      index: sheetNumber,
      dirHint: 1,
      progress: 0,
      targetProgress: 0,
      startProgress: 0,
      animStartTime: 0,
      animDuration: 680,
      lastDeformP: Number.NaN,
      lastDeformOpen: Number.NaN,
      lastDeformDir: Number.NaN,
      group,
      frontGeo,
      backGeo,
      frontMesh,
      backMesh,
    };
  });

  const leftEdge = createStackEdge(size, true);
  const rightEdge = createStackEdge(size, false);
  bookGroup.add(leftEdge.mesh, rightEdge.mesh);

  /* ── 7. Cover Hinge, Spring Tilt, Glow & Drag-to-Flip State ── */
  let currentSpread = 0;
  let frontCoverP = 0;
  let frontCoverTarget = 0;
  let frontCoverStart = 0;
  let frontAnimStart = 0;

  let backCoverP = 0;
  let backCoverTarget = 0;
  let backCoverStart = 0;
  let backAnimStart = 0;

  let bookCenterX = -PAGE_W * 0.5;
  let bookTargetX = -PAGE_W * 0.5;

  const tiltSpring = createTiltSpring();

  interface DragFlipState {
    kind: 'front-cover' | 'back-cover' | 'sheet';
    dir: 'next' | 'prev';
    sheet?: PaperSheet3D;
    rawP: number;
  }

  let pointerDown = false;
  let pointerId = -1;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTime = 0;
  let dragMoved = false;
  let deskDrag = false;
  let lastX = 0;
  let lastY = 0;
  let dragFlip: DragFlipState | null = null;

  let hoveredPageKey: PageKey | null = null;
  let entryTimer = 0;
  let copyTimer = 0;
  let disposed = false;

  // Render-on-demand loop handle (declared here so interaction/API handlers can call invalidate())
  let rafId = 0;
  let lastPhysicsNow = 0;
  let lastRenderNow = 0;
  let shadowDirty = true;
  let scheduleRenderFn: () => void = () => {};

  const invalidate = (updateShadow = false) => {
    if (updateShadow) shadowDirty = true;
    if (disposed || document.hidden) return;
    scheduleRenderFn();
  };

  const returnToReading = (immediate = false) => {
    if (!inspection.active) return;
    inspection.release(immediate || reducedMotionMq.matches);
    invalidate(true);
  };

  const updateHash = (spread: number, closedSlug?: string) => {
    // The reader emits cs:closed before the slide-out finishes. Only replace
    // its fallback, never a live project link or an unrelated fragment.
    const hash = window.location.hash;
    const readerFallback = closedSlug && (hash === '#work' || hash === '#' + closedSlug);
    if (!readerFallback) {
      if (document.querySelector('dialog[open]')) return;
      if (hash && !hash.startsWith(HASH_PREFIX)) return;
    }
    const meta = PASSPORT_3D_SPREADS[spread];
    if (!meta) return;
    const targetHash = spread === 0 ? '' : `${HASH_PREFIX}${meta.id}`;
    if (hash !== targetHash) {
      try {
        const url = targetHash
          ? `${window.location.pathname}${window.location.search}${targetHash}`
          : `${window.location.pathname}${window.location.search}`;
        window.history.replaceState(null, '', url);
      } catch {}
    }
  };

  const emitSpread = () => {
    const meta = PASSPORT_3D_SPREADS[currentSpread] ?? PASSPORT_3D_SPREADS[0];
    callbacks.onSpreadChange?.(currentSpread, meta);
  };

  const clearHover = () => {
    if (renderState.hoveredId || hoveredPageKey) {
      const prevKey = hoveredPageKey;
      renderState.hoveredId = null;
      hoveredPageKey = null;
      if (prevKey) {
        pageStore.invalidate(prevKey);
        invalidate();
      }
      callbacks.onHoverChange?.(null);
    }
    renderer.domElement.style.cursor = 'grab';
  };

  const goToSpread = (targetInput: number, forceInstant = false) => {
    const target = clamp(Math.round(targetInput), 0, MAX_SPREAD);
    returnToReading(true);
    const sameSpread = target === currentSpread;
    const needsCoverSnap =
      (target >= 1 ? 1 : 0) !== frontCoverTarget ||
      (target >= MAX_SPREAD ? 1 : 0) !== backCoverTarget;
    if (sameSpread && !forceInstant && !needsCoverSnap) return;

    clearHover();
    resetTiltSpring(tiltSpring, forceInstant);

    const prev = currentSpread;
    currentSpread = target;
    const now = performance.now();
    const instant = forceInstant || reducedMotionMq.matches;
    const forward = target >= prev;

    const nextFrontTarget = target >= 1 ? 1 : 0;
    if (nextFrontTarget !== frontCoverTarget || instant) {
      frontCoverStart = frontCoverP;
      frontCoverTarget = nextFrontTarget;
      frontAnimStart = now;
      if (instant) frontCoverP = nextFrontTarget;
    }

    const nextBackTarget = target >= MAX_SPREAD ? 1 : 0;
    if (nextBackTarget !== backCoverTarget || instant) {
      backCoverStart = backCoverP;
      backCoverTarget = nextBackTarget;
      backAnimStart = now;
      if (instant) backCoverP = nextBackTarget;
    }

    bookTargetX = target === 0 ? -PAGE_W * 0.5 : target === MAX_SPREAD ? PAGE_W * 0.5 : 0;
    if (instant) bookCenterX = bookTargetX;

    // On multi-spread jumps the opening board leads the paper stack.
    // The closing board follows the last sheet in either direction.
    const staggerMs = Math.min(85, 510 / Math.max(1, Math.abs(target - prev)));
    const openingCover = (forward && prev === 0) || (!forward && prev === MAX_SPREAD);
    let staggerIndex = openingCover ? 1 : 0;
    const orderedSheets = forward ? paperSheets : [...paperSheets].reverse();
    orderedSheets.forEach((sheet) => {
      const shouldFlip = sheet.index < target ? 1 : 0;
      if (shouldFlip !== sheet.targetProgress || instant) {
        sheet.dirHint = shouldFlip > sheet.progress ? 1 : -1;
        sheet.startProgress = sheet.progress;
        sheet.targetProgress = shouldFlip;
        sheet.animStartTime = now + staggerIndex * staggerMs;
        sheet.animDuration = 680;
        if (instant) sheet.progress = shouldFlip;
        staggerIndex++;
      }
    });

    if (!instant && prev !== target) {
      if (target === 0) frontAnimStart = now + staggerIndex * staggerMs;
      if (target === MAX_SPREAD) backAnimStart = now + staggerIndex * staggerMs;
    }

    if (!forceInstant && prev !== target) {
      sfx.play('flip');
    }
    emitSpread();
    updateHash(currentSpread);
    invalidate(true);
  };

  const next = () => {
    if (currentSpread < MAX_SPREAD) goToSpread(currentSpread + 1);
  };

  const prev = () => {
    if (currentSpread > 0) goToSpread(currentSpread - 1);
  };

  /* ── 8. Active-Spread Three.js Raycaster (Hover, Tilt, Click) ── */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  const isAnimatingBook = () =>
    frontCoverP !== frontCoverTarget ||
    backCoverP !== backCoverTarget ||
    paperSheets.some((s) => s.progress !== s.targetProgress);

  // Choose one gesture at pointer-down, even if the drag crosses the book.
  const hitsBook = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObject(bookGroup, true).length > 0;
  };

  const getActiveInteractiveMeshes = (): THREE.Mesh[] => {
    if (document.querySelector('dialog[open]') || isAnimatingBook() || dragFlip) return [];
    if (currentSpread === 0 || currentSpread === MAX_SPREAD) return [];
    return [
      paperSheets[currentSpread - 2]?.backMesh ?? endpaperLeftMesh,
      paperSheets[currentSpread - 1]?.frontMesh ?? endpaperRightMesh,
    ];
  };

  const hitTestPointer = (
    clientX: number,
    clientY: number,
  ): { pageKey: PageKey; region: HitRegion } | null => {
    const meshes = getActiveInteractiveMeshes();
    if (!meshes.length) return null;

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(meshes, false);
    for (const hit of hits) {
      const pageKey = hit.object.userData.pageKey as PageKey | undefined;
      if (!pageKey || !hit.uv) continue;
      const regions = pageStore.regions[pageKey];
      if (!regions) continue;
      const { px, py } = size.page.toArt(hit.uv.x, hit.uv.y);
      for (const region of regions) {
        if (containsPoint(region, px, py, renderState.hoveredId)) {
          return { pageKey, region };
        }
      }
    }
    return null;
  };

  const updateClosedCoverHoverTilt = (clientX: number, clientY: number) => {
    if (
      !finePointerMq.matches ||
      reducedMotionMq.matches ||
      dragFlip ||
      isAnimatingBook() ||
      document.querySelector('dialog[open]') ||
      (currentSpread !== 0 && currentSpread !== MAX_SPREAD)
    ) {
      if (tiltSpring.tHover !== 0) resetTiltSpring(tiltSpring, false);
      return;
    }

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    const coverMesh = currentSpread === 0 ? frontBoardMesh : backBoardMesh;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(coverMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      const nx = clamp(hits[0].uv.x * 2 - 1, -1, 1);
      const ny = clamp((1 - hits[0].uv.y) * 2 - 1, -1, 1);
      tiltSpring.tx = nx;
      tiltSpring.ty = ny;
      tiltSpring.tHover = 1;
      renderer.domElement.style.cursor = 'pointer';
      invalidate(true);
    } else {
      if (tiltSpring.tHover !== 0 || tiltSpring.tx !== 0 || tiltSpring.ty !== 0) {
        resetTiltSpring(tiltSpring, false);
        invalidate(true);
      }
      renderer.domElement.style.cursor = 'grab';
    }
  };

  /* ── 9. Pointer Drag-to-Flip, Hover Tilt & Click ── */
  const onPointerDown = (e: PointerEvent) => {
    if (!e.isPrimary || pointerDown || isAnimatingBook() || e.button !== 0 ||
        document.querySelector('dialog[open]')) return;
    deskDrag = !hitsBook(e);
    if (!deskDrag && inspection.active) {
      returnToReading();
      return;
    }
    lastX = e.clientX;
    lastY = e.clientY;
    pointerDown = true;
    dragMoved = false;
    dragFlip = null;
    pointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartTime = performance.now();
    try {
      renderer.domElement.setPointerCapture(e.pointerId);
    } catch {}
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!pointerDown) {
      if (inspection.active) return;
      if (currentSpread === 0 || currentSpread === MAX_SPREAD) {
        updateClosedCoverHoverTilt(e.clientX, e.clientY);
      } else {
        if (tiltSpring.tHover !== 0) {
          resetTiltSpring(tiltSpring, false);
          invalidate();
        }
        const hit = hitTestPointer(e.clientX, e.clientY);
        const nextId = hit?.region.id ?? null;
        const nextKey = hit?.pageKey ?? null;
        if (nextId !== renderState.hoveredId) {
          const prevKey = hoveredPageKey;
          renderState.hoveredId = nextId;
          hoveredPageKey = nextKey;
          if (prevKey && prevKey !== nextKey) pageStore.invalidate(prevKey);
          if (nextKey) pageStore.invalidate(nextKey);
          renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
          callbacks.onHoverChange?.(
            hit ? (renderState.lang === 'th' ? hit.region.labelTh : hit.region.labelEn) : null,
          );
          invalidate();
        }
      }
      return;
    }

    if (e.pointerId !== pointerId) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (!dragMoved && Math.hypot(dx, dy) > 6) {
      dragMoved = true;
      if (deskDrag) {
        clearHover();
        resetTiltSpring(tiltSpring, true);
        renderer.domElement.style.cursor = 'grabbing';
      }
    }

    if (deskDrag) {
      if (!dragMoved) return;
      const sensitivity = Math.PI / Math.max(150, Math.min(rect.width, rect.height) * 0.49);
      inspection.rotate((e.clientX - lastX) * sensitivity, (e.clientY - lastY) * sensitivity);
      lastX = e.clientX;
      lastY = e.clientY;
      invalidate(true);
      return;
    }

    if (!dragFlip) {
      if (
        Math.abs(dx) < 10 ||
        Math.abs(dy) > Math.abs(dx) * 1.15 ||
        reducedMotionMq.matches ||
        document.querySelector('dialog[open]')
      ) {
        return;
      }

      const dir: 'next' | 'prev' = dx < 0 ? 'next' : 'prev';
      if ((dir === 'next' && currentSpread >= MAX_SPREAD) || (dir === 'prev' && currentSpread <= 0)) {
        return;
      }

      if (dir === 'next') {
        if (currentSpread === 0) {
          dragFlip = { kind: 'front-cover', dir, rawP: 0 };
        } else if (currentSpread === MAX_SPREAD - 1) {
          dragFlip = { kind: 'back-cover', dir, rawP: 0 };
        } else {
          dragFlip = { kind: 'sheet', dir, sheet: paperSheets[currentSpread - 1], rawP: 0 };
        }
      } else {
        if (currentSpread === MAX_SPREAD) {
          dragFlip = { kind: 'back-cover', dir, rawP: 0 };
        } else if (currentSpread === 1) {
          dragFlip = { kind: 'front-cover', dir, rawP: 0 };
        } else {
          dragFlip = { kind: 'sheet', dir, sheet: paperSheets[currentSpread - 2], rawP: 0 };
        }
      }

      resetTiltSpring(tiltSpring, false);
      clearHover();
      renderer.domElement.style.cursor = 'grabbing';
    }

    if (dragFlip) {
      const viewH = 2 * camera.position.length() * Math.tan(camera.fov * Math.PI / 360);
      const dragSpan = Math.max(140, rect.height * PAGE_W * scaleGroup.scale.x / viewH);
      const rawP = clamp(dragFlip.dir === 'next' ? -dx / dragSpan : dx / dragSpan, 0, 1);
      dragFlip.rawP = rawP;
      const val = dragFlip.dir === 'next' ? rawP : 1 - rawP;

      if (dragFlip.kind === 'front-cover') {
        frontCoverP = val;
        frontCoverTarget = val;
        frontCoverStart = val;
        bookTargetX = lerp(-PAGE_W * 0.5, 0, val);
      } else if (dragFlip.kind === 'back-cover') {
        backCoverP = val;
        backCoverTarget = val;
        backCoverStart = val;
        bookTargetX = lerp(0, PAGE_W * 0.5, val);
      } else if (dragFlip.sheet) {
        dragFlip.sheet.dirHint = dragFlip.dir === 'next' ? 1 : -1;
        dragFlip.sheet.progress = val;
        dragFlip.sheet.targetProgress = val;
        dragFlip.sheet.startProgress = val;
      }
      invalidate(true);
    }
  };

  const triggerProject = (slug: string) => {
    if (!slug || renderState.entrySlug) return;
    const pageKey = PROJECT_TO_PAGE_KEY[slug];
    sfx.play('stamp');
    renderState.entrySlug = slug;
    if (pageKey) {
      pageStore.invalidate(pageKey);
      invalidate();
    }
    const delay = reducedMotionMq.matches ? 0 : 340;
    window.clearTimeout(entryTimer);
    entryTimer = window.setTimeout(() => {
      callbacks.onOpenProject?.(slug);
    }, delay);
  };

  let copying = false;
  const triggerCopyEmail = async () => {
    if (disposed || copying) return;
    copying = true;
    let copied = false;
    try {
      await navigator.clipboard.writeText(contact.email);
      copied = true;
    } catch {
      // Clipboard access can be missing or blocked by the browser.
    } finally {
      copying = false;
    }
    if (disposed) return;
    renderState.copiedEmail = copied;
    renderState.copyFailed = !copied;
    pageStore.invalidate('contactRight');
    invalidate();
    if (copied) {
      sfx.play('copy');
      callbacks.onEmailCopied?.();
    } else {
      callbacks.onEmailCopyFailed?.();
    }
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      renderState.copiedEmail = false;
      renderState.copyFailed = false;
      if (!disposed) {
        pageStore.invalidate('contactRight');
        invalidate();
      }
    }, 2400);
  };

  const setKeyboardFocus = (regionId: string | null) => {
    if (regionId === renderState.hoveredId) return;
    const prevKey = hoveredPageKey;
    const nextKey = regionId ? (REGION_TO_PAGE_KEY[regionId] ?? null) : null;
    renderState.hoveredId = regionId;
    hoveredPageKey = nextKey;
    if (prevKey && prevKey !== nextKey) pageStore.invalidate(prevKey);
    if (nextKey) pageStore.invalidate(nextKey);
    invalidate();
  };

  const finishDragOrClick = (e: PointerEvent, cancelled = false) => {
    if (!pointerDown || e.pointerId !== pointerId) return;
    pointerDown = false;
    pointerId = -1;
    renderer.domElement.style.cursor = 'grab';

    if (deskDrag) {
      deskDrag = false;
      returnToReading();
      return;
    }

    const dx = e.clientX - dragStartX;
    const dt = Math.max(1, performance.now() - dragStartTime);
    const velocity = Math.abs(dx) / dt;

    if (dragFlip) {
      const activeDrag = dragFlip;
      dragFlip = null;
      const shouldCommit =
        !cancelled &&
        (activeDrag.rawP > 0.22 || (activeDrag.rawP > 0.08 && velocity > 0.42));

      if (shouldCommit) {
        goToSpread(activeDrag.dir === 'next' ? currentSpread + 1 : currentSpread - 1);
      } else {
        const now = performance.now();
        if (activeDrag.kind === 'front-cover') {
          frontCoverStart = frontCoverP;
          frontCoverTarget = currentSpread >= 1 ? 1 : 0;
          frontAnimStart = now;
          bookTargetX = currentSpread === 0 ? -PAGE_W * 0.5 : 0;
        } else if (activeDrag.kind === 'back-cover') {
          backCoverStart = backCoverP;
          backCoverTarget = currentSpread >= MAX_SPREAD ? 1 : 0;
          backAnimStart = now;
          bookTargetX = currentSpread >= MAX_SPREAD ? PAGE_W * 0.5 : 0;
        } else if (activeDrag.sheet) {
          const s = activeDrag.sheet;
          s.startProgress = s.progress;
          s.targetProgress = s.index < currentSpread ? 1 : 0;
          s.animStartTime = now;
          s.animDuration = 320;
        }
        invalidate(true);
      }
      return;
    }

    if (cancelled || dragMoved) return;

    const hit = hitTestPointer(e.clientX, e.clientY);
    if (hit) {
      const { region } = hit;
      if (region.kind === 'project' && region.slug) {
        triggerProject(region.slug);
        return;
      }
      if (region.kind === 'email') {
        triggerCopyEmail();
        return;
      }
      if (region.kind === 'link' && region.href) {
        window.open(region.href, '_blank', 'noopener,noreferrer');
        return;
      }
    }

    const rect = renderer.domElement.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    if (currentSpread === 0) {
      goToSpread(1);
    } else if (currentSpread === MAX_SPREAD) {
      goToSpread(MAX_SPREAD - 1);
    } else if (relX < 0.45) {
      prev();
    } else if (relX > 0.55) {
      next();
    }
  };

  const onPointerUp = (e: PointerEvent) => finishDragOrClick(e, false);
  const onPointerCancel = (e: PointerEvent) => finishDragOrClick(e, true);
  const cancelDeskDrag = () => {
    if (deskDrag) {
      const id = pointerId;
      pointerDown = deskDrag = false;
      pointerId = -1;
      if (renderer.domElement.hasPointerCapture(id)) renderer.domElement.releasePointerCapture(id);
      renderer.domElement.style.cursor = 'grab';
    }
    returnToReading();
  };
  const onWindowBlur = () => {
    if (deskDrag) cancelDeskDrag();
  };
  const onPointerLeave = () => {
    if (tiltSpring.tHover !== 0 || tiltSpring.tx !== 0 || tiltSpring.ty !== 0) {
      resetTiltSpring(tiltSpring, false);
      invalidate(true);
    }
    clearHover();
  };

  // Mouse wheel & two-finger trackpad scroll page-turn (with momentum cooldown)
  let wheelAccum = 0;
  let lastWheelFlip = 0;
  let wheelResetTimer = 0;
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || pointerDown || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheelFlip < 460) {
      wheelAccum = 0;
      return;
    }
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAccum += delta;
    window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(() => {
      wheelAccum = 0;
    }, 180);

    if (Math.abs(wheelAccum) >= 52) {
      const goNext = wheelAccum > 0;
      wheelAccum = 0;
      lastWheelFlip = now;
      if (goNext) next();
      else prev();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' && (deskDrag || inspection.active)) {
      e.preventDefault();
      cancelDeskDrag();
      return;
    }
    if (pointerDown) return;
    if (document.querySelector('dialog[open]')) return;
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' ||
        active.tagName === 'TEXTAREA' ||
        active.tagName === 'SELECT' ||
        (active as HTMLElement).isContentEditable)
    ) {
      return;
    }
    if (e.shiftKey && e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (isAnimatingBook()) return;
      clearHover();
      resetTiltSpring(tiltSpring, true);
      const angle = Math.PI / 6;
      inspection.rotate(
        e.key === 'ArrowRight' ? angle : e.key === 'ArrowLeft' ? -angle : 0,
        e.key === 'ArrowDown' ? angle : e.key === 'ArrowUp' ? -angle : 0,
      );
      invalidate(true);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerCancel);
  renderer.domElement.addEventListener('lostpointercapture', onPointerCancel);
  window.addEventListener('blur', onWindowBlur);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  const onHashChange = () => {
    const target = parseHashSpread();
    if (target !== null && target !== currentSpread) {
      goToSpread(target);
    }
  };
  window.addEventListener('hashchange', onHashChange);

  /* ── 10. Resize & Render-on-Demand Animation Loop (0 FPS Idle, <=60 FPS Active) ── */
  // One bounded job per idle period, only after a frame has settled.
  // Turning immediately is safe: paint() prepares exposed faces synchronously.
  let cancelPreparation: (() => void) | undefined;
  const preparePages = () => {
    if (cancelPreparation) return;
    const run = () => {
      cancelPreparation = undefined;
      if (disposed || rafId || document.hidden || document.querySelector('dialog[open]')) return;
      if (pageStore.prepareOne()) preparePages();
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(run);
      cancelPreparation = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(run, 50);
      cancelPreparation = () => window.clearTimeout(id);
    }
  };

  const renderFrame = (now: number) => {
    rafId = 0;
    if (disposed || document.hidden || document.querySelector('dialog[open]')) {
      setClockActive?.(false);
      lastPhysicsNow = 0;
      return;
    }

    // Strict <=60 FPS cap on 120Hz ProMotion displays (idle wake renders immediately since elapsed >= 14.5ms)
    if (lastRenderNow > 0 && now - lastRenderNow < MIN_FRAME_INTERVAL_MS) {
      rafId = window.requestAnimationFrame(renderFrame);
      return;
    }
    lastRenderNow = now;

    const dtSec = lastPhysicsNow > 0 ? clamp((now - lastPhysicsNow) / 1000, 0.001, 0.05) : 1 / 60;
    lastPhysicsNow = now;

    let frontMoving = false;
    if (frontCoverP !== frontCoverTarget) {
      const dur = dragFlip ? 320 : 720;
      const t = clamp((now - frontAnimStart) / dur, 0, 1);
      frontCoverP = lerp(frontCoverStart, frontCoverTarget, easeInOutCubic(t));
      if (t >= 1) {
        frontCoverP = frontCoverTarget;
      } else {
        frontMoving = true;
      }
    }

    let backMoving = false;
    if (backCoverP !== backCoverTarget) {
      const dur = dragFlip ? 320 : 720;
      const t = clamp((now - backAnimStart) / dur, 0, 1);
      backCoverP = lerp(backCoverStart, backCoverTarget, easeInOutCubic(t));
      if (t >= 1) {
        backCoverP = backCoverTarget;
      } else {
        backMoving = true;
      }
    }

    const openOnly = clamp(frontCoverP - backCoverP, 0, 1);
    const wasZooming = zoom !== targetZoom;
    if (wasZooming) {
      zoom = lerp(zoom, targetZoom, 1 - Math.exp(-18 * dtSec));
      if (reducedMotionMq.matches || Math.abs(targetZoom - zoom) < 0.0005) zoom = targetZoom;
    }
    const scale = fit * zoom * lerp(size.closedScale, size.openedScale, openOnly);
    scaleGroup.scale.setScalar(scale);

    frontCoverPivot.rotation.z = Math.PI * frontCoverP;
    frontCoverPivot.position.x = 0;
    frontCoverPivot.position.y = lerp(BOOK_STACK_TOP, BOARD_TOTAL_THICK + 0.004, frontCoverP);

    backCoverPivot.rotation.z = Math.PI * backCoverP;
    backCoverPivot.position.x = 0;
    backCoverPivot.position.y = lerp(0.004, BOOK_STACK_TOP + BOARD_TOTAL_THICK + 0.004, backCoverP);

    if (postcardMesh) {
      const cardY = backCoverPivot.position.y + Math.cos(backCoverPivot.rotation.z) * insertY;
      const topZ = camera.position.z / scale + (cardY - camera.position.y / scale) * toolbarSlope;
      // The rotated card extends 0.83 units above its centre.
      postcardMesh.position.z = Math.max(-PAGE_H * 0.5 + 0.24, topZ + 0.83);
    }

    const spineY = lerp((BOOK_STACK_TOP + BOARD_TOTAL_THICK) * 0.5, BOARD_TOTAL_THICK * 0.34, openOnly);
    const spineScaleY = 2 * spineY / size.spineThickness;
    const spineScaleX = lerp(1, 1.8, openOnly);
    spineMesh.position.set(
      (2 * backCoverP - 1) * spineRadius * 0.65 * (1 - openOnly),
      spineY,
      0,
    );
    spineMesh.scale.set(spineScaleX, spineScaleY, 1);

    // Show center saddle-stitch staples & binding tabs cleanly once book is open
    bindingStaplesGroup.visible = openOnly > 0.65;

    let sheetsMoving = false;
    let firstSpread = 1;
    let lastSpread = 1;
    let leftTemplate: PaperSheet3D | undefined;
    let rightTemplate: PaperSheet3D | undefined;
    paperSheets.forEach((sheet) => {
      if (sheet.progress !== sheet.targetProgress) {
        const elapsed = now - sheet.animStartTime;
        if (elapsed >= 0) {
          const t = clamp(elapsed / sheet.animDuration, 0, 1);
          sheet.progress = lerp(sheet.startProgress, sheet.targetProgress, easeInOutCubic(t));
          if (t >= 1) {
            sheet.progress = sheet.targetProgress;
          } else {
            sheetsMoving = true;
          }
        } else {
          // Staggered sheet waiting for its start delay
          sheetsMoving = true;
        }
      }

      const rightStackY = PAPER_BASE_Y + (paperSheets.length - sheet.index) * SHEET_STEP_Y;
      const leftStackY = PAPER_BASE_Y + sheet.index * SHEET_STEP_Y;
      const liftArc = Math.sin(Math.PI * sheet.progress) * 0.026;
      sheet.group.position.x = 0;
      sheet.group.position.y = lerp(rightStackY, leftStackY, sheet.progress) + liftArc;

      const p = sheet.progress;
      deformPaperSheet(size, sheet, openOnly, p === 0 ? rightTemplate : p === 1 ? leftTemplate : undefined);
      if (p === 0) rightTemplate ??= sheet;
      if (p === 1) leftTemplate ??= sheet;
      if (p === 1 && sheet.index === firstSpread) firstSpread++;
      if (p > 0) lastSpread = sheet.index + 1;
    });

    // Use actual sheet positions, not the destination of a drag or jump.
    pageStore.paint(firstSpread, lastSpread);

    // Center passport smoothly (frame-rate independent)
    const centerRate =
      dragFlip && (dragFlip.kind === 'front-cover' || dragFlip.kind === 'back-cover') ? 25.8 : 9.05;
    if (Math.abs(bookTargetX - bookCenterX) < 0.0005) {
      bookCenterX = bookTargetX;
    } else {
      bookCenterX += (bookTargetX - bookCenterX) * (1 - Math.exp(-centerRate * dtSec));
      if (Math.abs(bookTargetX - bookCenterX) < 0.0005) bookCenterX = bookTargetX;
    }
    bookPivot.position.x = bookCenterX;
    const centerMoving = bookCenterX !== bookTargetX;

    // Motion-Primitives Spring Tilt on Closed Hardcover (`rotationFactor = 9.5`, `isReverse = true`)
    const tiltMoving = stepTiltSpring(tiltSpring, dtSec);
    const maxRad = (9.5 * Math.PI) / 180;
    tiltGroup.rotation.x = tiltSpring.y * maxRad;
    tiltGroup.rotation.z = -tiltSpring.x * maxRad;
    tiltGroup.position.y = tiltSpring.hover * 0.42 - inspection.center;
    const rotating = inspection.step(dtSec, reducedMotionMq.matches);
    const lift = inspection.place(COVER_W * (0.5 + openOnly * 0.5), COVER_H * 0.5, scale);

    // Only bridge settled stacks. Thicker editions expose the cut even at rest.
    const closed = currentSpread === 0 || currentSpread === MAX_SPREAD;
    if (!dragFlip && !isAnimatingBook() && (closed || inspection.active || size.paper > 0.1)) {
      const leftCount = clamp(currentSpread - 1, 0, paperSheets.length);
      const leftY = frontCoverPivot.position.y - endpaperLeftMesh.position.y;
      const rightY = backCoverPivot.position.y + (backCoverP ? -1 : 1) * endpaperRightMesh.position.y;
      leftEdge.update(paperSheets[leftCount - 1], currentSpread === MAX_SPREAD, leftY, rightY);
      rightEdge.update(paperSheets[leftCount], currentSpread === 0, rightY,
        frontCoverPivot.position.y + endpaperLeftMesh.position.y);
    } else {
      leftEdge.mesh.visible = rightEdge.mesh.visible = false;
    }

    // Grounded ambient occlusion shadow adapts to closed vs open footprint and tilt lift
    const footprintW = lerp(1, 1.92, openOnly);
    const liftSpread = 1 + tiltSpring.hover * 0.08 + lift * 0.1;
    contactShadowMat.opacity = shadowOpacity / (1 + lift * 3);
    contactShadowMesh.scale.set(footprintW * liftSpread, 1, liftSpread);
    contactShadowMesh.position.x =
      bookCenterX + lerp(PAGE_W * 0.5, -PAGE_W * 0.5, backCoverP) * (1 - openOnly) + 0.09;
    contactShadowMesh.position.z = 0.09 + tiltSpring.hover * 0.06;

    const needsMoreFrames =
      frontMoving || backMoving || sheetsMoving || centerMoving || tiltMoving || rotating || zoom !== targetZoom;

    // Refresh shadow map ONLY when book geometry/pose changed (skip on pure texture redraws)
    if (shadowDirty || wasZooming || needsMoreFrames || dragFlip !== null) {
      keyLight.shadow.needsUpdate = true;
      shadowDirty = false;
    }

    renderer.render(scene, camera);
    if (renderer.domElement.parentNode !== host) host.replaceChildren(renderer.domElement);

    if (needsMoreFrames && !document.hidden && !document.querySelector('dialog[open]')) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      setClockActive?.(false);
      lastPhysicsNow = 0;
      preparePages();
    }
  };

  scheduleRenderFn = () => {
    if (disposed || document.hidden || document.querySelector('dialog[open]')) return;
    if (!rafId) {
      setClockActive?.(true);
      lastPhysicsNow = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  let lastWidth = 0;
  let lastHeight = 0;
  const resize = () => {
    const rect = host.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    if (w === lastWidth && h === lastHeight) return;
    lastWidth = w;
    lastHeight = h;
    renderer.setSize(w, h, false);
    updateCameraFit(w, h);
    invalidate(true);
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  const onVisibility = () => {
    if (document.hidden) {
      setClockActive?.(false);
      cancelDeskDrag();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastPhysicsNow = 0;
    } else {
      invalidate();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onDialogClose = () => {
    invalidate();
  };
  document.addEventListener('close', onDialogClose, true);

  const initialHashSpread = parseHashSpread();
  if (initialHashSpread !== null && initialHashSpread !== 0) {
    goToSpread(initialHashSpread, true);
  } else {
    emitSpread();
    invalidate();
  }

  callbacks.onReady?.({ backendName });

  return {
    goToSpread,
    next,
    prev,
    async setDarkMode(isDark: boolean) {
      scene.background = new THREE.Color(isDark ? '#08120e' : '#1b472d');
      if (envRT) scene.environmentIntensity = isDark ? 0.55 : 0.85;
      mat.setDarkMode(isDark);
      shadowOpacity = isDark ? 0.82 : 0.72;
      renderer.toneMappingExposure = isDark ? 0.96 : 1.02;
      hemiLight.intensity = isDark ? 0.26 : 0.48;
      keyLight.intensity = isDark ? 1.25 : 2.35;
      rimLight.intensity = isDark ? 0.4 : 0.5;
      lampLight.intensity = isDark ? 56 : 0;
      invalidate(true);
    },
    setLang(lang: 'en' | 'th') {
      if (renderState.lang === lang) return;
      renderState.lang = lang;
      pageStore.invalidate();
      emitSpread();
      invalidate();
    },
    setCoverColor(colorId: CoverColorId) {
      const theme = coverPbr.setColor(colorId);
      currentCoverColor = theme.id;
      saveCoverColor(theme.id);
      applyFinish('passport', colorId);
      invalidate();
      return theme;
    },
    previewCover(material) {
      // A proof must not replace the reader's saved leather colour.
      coverPbr.setColor('cobalt', material);
      applyFinish(material, 'cobalt');
      invalidate();
    },
    getCoverColor: () => currentCoverColor,
    markVisited(slug: string) {
      if (!slug) return;
      const key = PROJECT_TO_PAGE_KEY[slug];
      if (!key || visitedSlugs.has(slug)) return;
      visitedSlugs.add(slug);
      saveVisitedSlugs(visitedSlugs);
      pageStore.invalidate(key);
      // The visit counter lives across the fold for left-hand prints.
      if (key.endsWith('Left')) pageStore.invalidate(book.byKey.get(key)!.right);
      invalidate();
    },
    goToProjectSpread(slug: string) {
      const targetSpread = PROJECT_TO_SPREAD[slug];
      if (typeof targetSpread !== 'number') return;
      // Browser Back may already have restored a different Passport spread.
      const target = parseHashSpread() ?? targetSpread;
      if (target !== currentSpread) goToSpread(target);
      updateHash(target, slug);
    },
    clearEntryStamp() {
      if (!renderState.entrySlug) return;
      const slug = renderState.entrySlug;
      renderState.entrySlug = null;
      const key = PROJECT_TO_PAGE_KEY[slug];
      if (key) {
        pageStore.invalidate(key);
        invalidate();
      }
    },
    triggerProject,
    triggerCopyEmail,
    setKeyboardFocus,
    getSpread: () => currentSpread,
    setZoom(percent) {
      if (!Number.isFinite(percent)) return;
      targetZoom = clamp(percent, zoomRange.min, zoomRange.max) / 100;
      invalidate(true);
    },
    sfx,
    destroy() {
      if (disposed) return;
      disposed = true;
      cancelPreparation?.();
      setClockActive?.(false);
      window.clearTimeout(entryTimer);
      window.clearTimeout(copyTimer);
      window.clearTimeout(wheelResetTimer);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('close', onDialogClose, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('lostpointercapture', onPointerCancel);
      window.removeEventListener('blur', onWindowBlur);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('wheel', onWheel);

      keyLight.shadow.dispose();
      envRT?.dispose();

      scene.traverse((obj: THREE.Object3D) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else if (mesh.material) {
          mesh.material.dispose();
        }
      });
      pageStore.dispose();
      [
        mat.texture,
        coverPbr.frontMap,
        coverPbr.frontBump,
        coverPbr.frontMetalness,
        coverPbr.frontRoughness,
        coverPbr.backMap,
        coverPbr.backBump,
        coverPbr.spineMap,
        coverPbr.spineBump,
        coverPbr.rimMap,
        pageAlphaRight,
        pageAlphaLeft,
        contactShadowTex,
        postcardTex,
        postcardReverse,
        craftStickerTex,
      ].forEach((t) => t?.dispose());
      renderer.dispose();
    },
  };
}
