// Shared camera, inspection, gestures and turn timeline. Editions supply artwork,
// clickable regions and board meshes. All paper lives on the same XZ desk.
import * as THREE from 'three/webgpu';
import { zoomRange } from '../../data/book-format.ts';
import { fitBook, type BookSize } from './book-size.ts';
import { createBookInspection } from './book-inspection.ts';
import { archiveThickness, deformPaperSheet, sheetPose, stepArchiveTurn, type PaperSheet3D } from './book-paper.ts';
import { createTiltSpring, resetTiltSpring, stepTiltSpring } from '../tilt-spring.ts';
import type { PassportSfxApi } from '../passport-sfx';

// ~60 FPS cap on 120Hz ProMotion displays without dropping frames on 60Hz screens
export const MIN_FRAME_INTERVAL_MS = 14.5;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function startSheetTurn(sheet: PaperSheet3D, target: number, now: number, cancel = false) {
  // Retargeting a turn keeps its current shape but consumes no old impulse.
  if (sheet.progress === 0 || sheet.progress === 1) sheet.grip = undefined;
  else if (sheet.grip && sheet.targetProgress !== sheet.progress) sheet.grip.flick = 0;
  sheet.startProgress = sheet.progress;
  sheet.targetProgress = target;
  sheet.animStartTime = now;
  if (sheet.stock === 'archive') {
    sheet.startRecoil = sheet.progress === 0 || sheet.progress === 1 ? 0 : sheet.recoil;
    sheet.startCurl = sheet.progress === 0 || sheet.progress === 1 ? 0 : sheet.curl;
    const distance = Math.sqrt(Math.abs(target - sheet.progress));
    const duration = cancel ? 170 + 210 * distance : 160 + 520 * distance;
    sheet.animDuration = duration * (1 - 0.42 * (sheet.grip?.flick ?? 0));
  } else {
    if (!cancel) sheet.curl = target > sheet.progress ? 1 : -1;
    sheet.animDuration = cancel ? 320 : 680;
  }
}

// Keep only the end of a stroke. A long hold removes momentum, and a
// direction change starts a new stroke instead of averaging both directions.
const MAX_FLICK_SPEED = 4; // page widths per second
function createFlickTracker() {
  const windowMs = 90;
  const samples: { x: number; time: number }[] = [];
  function sample(e: PointerEvent) {
    const x = e.clientX;
    const time = e.timeStamp;
    const last = samples[samples.length - 1];
    if (samples.length > 1 && (x - last.x) * (last.x - samples[0].x) < 0 && Math.abs(x - last.x) > 2) {
      samples.splice(0, samples.length - 1);
    }
    samples.push({ x, time });
    while (samples.length > 1 && samples[1].time <= time - windowMs) samples.shift();
  }
  return {
    start(e: PointerEvent) {
      samples.length = 0;
      sample(e);
    },
    sample,
    // Signed page widths per second. Interpolate the window boundary
    // for sparse pointer events and cap very short bursts.
    release(e: PointerEvent, span: number) {
      sample(e);
      const first = samples[0],
        second = samples[1];
      if (!second) return 0;
      const start = Math.max(first.time, e.timeStamp - windowMs);
      const fraction = (start - first.time) / Math.max(1, second.time - first.time);
      const distance = (e.clientX - lerp(first.x, second.x, fraction)) / span;
      if (Math.abs(distance) < 0.018) return 0;
      return clamp((distance * 1000) / Math.max(24, e.timeStamp - start), -MAX_FLICK_SPEED, MAX_FLICK_SPEED);
    },
  };
}

interface BookMotionOptions {
  size: BookSize;
  canvas: HTMLCanvasElement;
  scaleGroup: THREE.Group;
  bookGroup: THREE.Group;
  paperSheets: PaperSheet3D[];
  frontBoardMesh: THREE.Mesh;
  backBoardMesh: THREE.Mesh;
  sfx: PassportSfxApi;
  invalidate: (shadow?: boolean) => void;
  clearHover: () => void;
  onHover: (event: PointerEvent) => boolean;
  onClick: (event: PointerEvent) => boolean;
  onSpread: (index: number) => void;
  // Allow for tabs and accessories beyond the board when inspecting a ring binder.
  extraWidth?: number;
  // Distance from the hinge axis to the inner edge of the sheet.
  gutter?: number;
}

export function createBookMotion(options: BookMotionOptions) {
  const {
    size,
    canvas,
    bookGroup,
    scaleGroup,
    paperSheets,
    frontBoardMesh,
    backBoardMesh,
    sfx,
    invalidate,
    clearHover,
    extraWidth = 0,
    gutter = 0,
  } = options;
  const { width: PAGE_W, coverW: COVER_W, coverH: COVER_H, base: PAPER_BASE_Y, step: SHEET_STEP_Y } = size;
  const MAX_SPREAD = paperSheets.length + 2;
  let fit = 1;
  let toolbarSlope = 0;
  let zoom = 1;
  let targetZoom = 1;
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerMq = window.matchMedia('(pointer: fine)');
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
  const tiltGroup = new THREE.Group();
  const bookPivot = new THREE.Group();
  bookPivot.add(bookGroup);
  tiltGroup.add(bookPivot);
  const inspection = createBookInspection(camera, size.spineThickness);
  inspection.pivot.add(tiltGroup);

  scaleGroup.add(inspection.pivot);

  // Cover hinges, tilt and drag state.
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
  let gripHeight = 0;
  let dragSpan = 1;
  const flick = createFlickTracker();
  let dragStartTime = 0;
  let dragMoved = false;
  let deskDrag = false;
  let lastX = 0;
  let lastY = 0;
  let dragFlip: DragFlipState | null = null;

  interface HoverPeekTarget {
    kind: 'front-cover' | 'back-cover' | 'sheet';
    dir: 'next' | 'prev';
    sheet?: PaperSheet3D;
  }
  const COVER_PEEK = 0.034;
  const SHEET_PEEK = 0.032;
  const SHEET_PEEK_CURL = 0.85;
  let peekSpec: HoverPeekTarget | null = null;
  let peek = 0;
  let peekTarget = 0;
  let peekHeight = 0;
  let peekHeightTarget = 0;
  const peekInvMatrix = new THREE.Matrix4();
  const peekRay = new THREE.Ray();
  let closeSoundTimer = 0;

  const clearPeek = (immediate = false) => {
    peekTarget = 0;
    if (immediate) {
      if (peekSpec?.sheet) peekSpec.sheet.hover = undefined;
      peek = 0;
      peekSpec = null;
    }
  };

  const returnToReading = (immediate = false) => {
    if (!inspection.active) return;
    inspection.release(immediate || reducedMotionMq.matches);
    invalidate(true);
  };

  const goToSpread = (targetInput: number, forceInstant = false) => {
    if (!Number.isFinite(targetInput)) return;
    const target = clamp(Math.round(targetInput), 0, MAX_SPREAD);
    returnToReading(true);
    const sameSpread = target === currentSpread;
    const needsCoverSnap =
      (target >= 1 ? 1 : 0) !== frontCoverTarget || (target >= MAX_SPREAD ? 1 : 0) !== backCoverTarget;
    if (sameSpread && !forceInstant && !needsCoverSnap) return;

    clearHover();
    resetTiltSpring(tiltSpring, forceInstant);
    window.clearTimeout(closeSoundTimer);
    closeSoundTimer = 0;

    const prev = currentSpread;
    currentSpread = target;
    const now = performance.now();
    const instant = forceInstant || reducedMotionMq.matches;
    const forward = target >= prev;

    const nextFrontTarget = target >= 1 ? 1 : 0;
    const nextBackTarget = target >= MAX_SPREAD ? 1 : 0;

    // Seamlessly continue from any active hover-peek angle instead of snapping flat first.
    if (!instant && peek > 0.001 && peekSpec) {
      if (peekSpec.kind === 'front-cover') {
        if (peekSpec.dir === 'next' && nextFrontTarget === 1) frontCoverP = clamp(frontCoverP + peek * COVER_PEEK, 0, 1);
        else if (peekSpec.dir === 'prev' && nextFrontTarget === 0) frontCoverP = clamp(frontCoverP - peek * COVER_PEEK, 0, 1);
      } else if (peekSpec.kind === 'back-cover') {
        if (peekSpec.dir === 'next' && nextBackTarget === 1) backCoverP = clamp(backCoverP + peek * COVER_PEEK, 0, 1);
        else if (peekSpec.dir === 'prev' && nextBackTarget === 0) backCoverP = clamp(backCoverP - peek * COVER_PEEK, 0, 1);
      } else if (peekSpec.kind === 'sheet' && peekSpec.sheet) {
        const s = peekSpec.sheet;
        const shouldFlip = s.index < target ? 1 : 0;
        if ((peekSpec.dir === 'next' && shouldFlip === 1) || (peekSpec.dir === 'prev' && shouldFlip === 0)) {
          const live = sheetPose(s);
          s.progress = live.progress;
          s.curl = live.curl;
          if (s.stock === 'archive') s.grip = { height: peekHeight, flick: 0 };
        }
      }
    }
    clearPeek(true);

    if (nextFrontTarget !== frontCoverTarget || instant) {
      frontCoverStart = frontCoverP;
      frontCoverTarget = nextFrontTarget;
      frontAnimStart = now;
      if (instant) frontCoverP = nextFrontTarget;
    }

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
    let nextTurn = now + (openingCover ? staggerMs : 0);
    // The binder's curved shoulder rises faster than the rigid board.
    // Give it clearance even on a long jump or rapid taps while opening.
    if (paperSheets[0]?.stock === 'archive') {
      if (forward && frontCoverP < 1) nextTurn = Math.max(nextTurn, frontAnimStart + 135);
      if (!forward && backCoverP > 0) nextTurn = Math.max(nextTurn, backAnimStart + 135);
    }
    const orderedSheets = forward ? paperSheets : [...paperSheets].reverse();
    let turnedSheets = 0;
    orderedSheets.forEach((sheet) => {
      const shouldFlip = sheet.index < target ? 1 : 0;
      if (shouldFlip !== sheet.targetProgress || instant) {
        if (prev !== target && shouldFlip !== sheet.targetProgress) turnedSheets++;
        startSheetTurn(sheet, shouldFlip, nextTurn);
        if (instant) {
          sheet.recoil = 0;
          sheet.progress = shouldFlip;
          sheet.grip = undefined;
        }
        nextTurn += staggerMs;
      }
    });

    if (!instant && prev !== target) {
      if (target === 0) frontAnimStart = nextTurn;
      if (target === MAX_SPREAD) backAnimStart = nextTurn;
    }

    if (!forceInstant && prev !== target) {
      const closingCover = target === 0 || target === MAX_SPREAD;
      if (turnedSheets > 0) sfx.play('flip');
      if (closingCover) {
        if (instant) {
          sfx.play('close');
        } else {
          const coverStart = target === 0 ? frontAnimStart : backAnimStart;
          const delayMs = Math.max(0, Math.round(coverStart - now + 420));
          closeSoundTimer = window.setTimeout(() => {
            closeSoundTimer = 0;
            sfx.play('close');
          }, delayMs);
        }
      }
    }

    options.onSpread(currentSpread);
    invalidate(true);
  };

  const next = () => {
    if (currentSpread < MAX_SPREAD) goToSpread(currentSpread + 1);
  };

  const prev = () => {
    if (currentSpread > 0) goToSpread(currentSpread - 1);
  };

  // Book and cover hit testing. Each edition owns its content hit regions.
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  const isAnimatingBook = () =>
    frontCoverP !== frontCoverTarget ||
    backCoverP !== backCoverTarget ||
    paperSheets.some((s) => s.progress !== s.targetProgress);

  // Choose one gesture at pointer-down, even if the drag crosses the book.
  const bookHit = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObject(bookGroup, true)[0];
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

    const rect = canvas.getBoundingClientRect();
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
      canvas.style.cursor = 'pointer';
      invalidate(true);
    } else {
      if (tiltSpring.tHover !== 0 || tiltSpring.tx !== 0 || tiltSpring.ty !== 0) {
        resetTiltSpring(tiltSpring, false);
        invalidate(true);
      }
      canvas.style.cursor = 'grab';
    }
  };

  // Intersect the static book plane (rather than the curling mesh) so lifting
  // the outer edge never pulls the surface out from under the cursor.
  const updateHoverPeek = (clientX: number, clientY: number) => {
    if (
      !finePointerMq.matches ||
      reducedMotionMq.matches ||
      dragFlip ||
      isAnimatingBook() ||
      document.querySelector('dialog[open]')
    ) {
      if (peekTarget !== 0) {
        clearPeek(false);
        invalidate(true);
      }
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((clientY - rect.top) / rect.height) * 2,
    );
    raycaster.setFromCamera(pointerNdc, camera);
    bookGroup.updateMatrixWorld();
    peekInvMatrix.copy(bookGroup.matrixWorld).invert();
    peekRay.copy(raycaster.ray).applyMatrix4(peekInvMatrix);
    if (Math.abs(peekRay.direction.y) < 1e-4) {
      if (peekTarget !== 0) {
        clearPeek(false);
        invalidate(true);
      }
      return;
    }
    const t = (size.spineThickness * 0.5 - peekRay.origin.y) / peekRay.direction.y;
    let nextSpec: HoverPeekTarget | null = null;
    let lz = 0;
    if (t > 0) {
      const lx = peekRay.origin.x + peekRay.direction.x * t;
      lz = peekRay.origin.z + peekRay.direction.z * t;
      if (Math.abs(lz) <= COVER_H * 0.52) {
        if (currentSpread === 0) {
          if (lx >= COVER_W * 0.36 && lx <= COVER_W * 1.04) nextSpec = { kind: 'front-cover', dir: 'next' };
        } else if (currentSpread === MAX_SPREAD) {
          if (lx <= -COVER_W * 0.36 && lx >= -COVER_W * 1.04) nextSpec = { kind: 'back-cover', dir: 'prev' };
        } else if (lx >= PAGE_W * 0.36 && lx <= COVER_W * 1.04) {
          nextSpec =
            currentSpread === MAX_SPREAD - 1
              ? { kind: 'back-cover', dir: 'next' }
              : { kind: 'sheet', dir: 'next', sheet: paperSheets[currentSpread - 1] };
        } else if (lx <= -PAGE_W * 0.36 && lx >= -COVER_W * 1.04) {
          nextSpec =
            currentSpread === 1
              ? { kind: 'front-cover', dir: 'prev' }
              : { kind: 'sheet', dir: 'prev', sheet: paperSheets[currentSpread - 2] };
        }
      }
    }

    if (nextSpec) {
      const h = clamp((2 * lz) / size.height, -0.88, 0.88);
      const same =
        peekSpec?.kind === nextSpec.kind &&
        peekSpec?.dir === nextSpec.dir &&
        peekSpec?.sheet === nextSpec.sheet;
      if (!same) {
        if (peekSpec?.sheet) peekSpec.sheet.hover = undefined;
        peekSpec = nextSpec;
        peek = 0;
        peekHeight = h;
      }
      peekHeightTarget = h;
      peekTarget = 1;
      invalidate(true);
    } else if (peekTarget !== 0) {
      clearPeek(false);
      invalidate(true);
    }
  };

  // Pointer drag-to-flip, hover tilt and click.
  const onPointerDown = (e: PointerEvent) => {
    if (
      !e.isPrimary ||
      pointerDown ||
      isAnimatingBook() ||
      e.button !== 0 ||
      document.querySelector('dialog[open]')
    )
      return;
    const hit = bookHit(e);
    deskDrag = !hit;
    if (!deskDrag && inspection.active) {
      returnToReading();
      return;
    }
    if (hit && paperSheets[0]?.stock === 'archive') {
      // Use book coordinates so zoom and perspective don't shift the grip.
      const z = bookGroup.worldToLocal(hit.point).z;
      gripHeight = clamp((2 * z) / size.height, -1, 1);
      flick.start(e);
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
      canvas.setPointerCapture(e.pointerId);
    } catch {}
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!pointerDown) {
      if (inspection.active || isAnimatingBook()) return;
      const handled = options.onHover(e);
      if (!handled && (currentSpread === 0 || currentSpread === MAX_SPREAD)) {
        updateClosedCoverHoverTilt(e.clientX, e.clientY);
      } else if (tiltSpring.tHover !== 0) {
        resetTiltSpring(tiltSpring, false);
        invalidate(true);
      }
      if (handled) {
        if (peekTarget !== 0) {
          clearPeek(false);
          invalidate(true);
        }
      } else {
        updateHoverPeek(e.clientX, e.clientY);
      }
      return;
    }

    if (e.pointerId !== pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (!dragMoved && Math.hypot(dx, dy) > 6) {
      dragMoved = true;
      if (deskDrag) {
        clearHover();
        clearPeek(true);
        resetTiltSpring(tiltSpring, true);
        canvas.style.cursor = 'grabbing';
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

      if (dragFlip.sheet?.stock === 'archive') dragFlip.sheet.grip = { height: gripHeight, flick: 0 };
      clearPeek(true);
      resetTiltSpring(tiltSpring, false);
      clearHover();
      canvas.style.cursor = 'grabbing';
    }

    if (dragFlip) {
      const viewH = 2 * camera.position.length() * Math.tan((camera.fov * Math.PI) / 360);
      dragSpan = Math.max(140, (rect.height * PAGE_W * scaleGroup.scale.x) / viewH);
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
        if (dragFlip.sheet.grip) flick.sample(e);
        const load = dragFlip.sheet.stock === 'archive' ? 0.84 : 1;
        dragFlip.sheet.curl = dragFlip.dir === 'next' ? load : -load;
        dragFlip.sheet.recoil = 0;
        dragFlip.sheet.progress = val;
        dragFlip.sheet.targetProgress = val;
        dragFlip.sheet.startProgress = val;
      }
      invalidate(true);
    }
  };

  const finishDragOrClick = (e?: PointerEvent, cancelled = !e) => {
    if (!pointerDown || (e && e.pointerId !== pointerId)) return;
    pointerDown = false;
    pointerId = -1;
    canvas.style.cursor = 'grab';

    if (deskDrag) {
      deskDrag = false;
      returnToReading();
      return;
    }

    const dx = (e?.clientX ?? dragStartX) - dragStartX;
    const dt = Math.max(1, performance.now() - dragStartTime);
    const velocity = Math.abs(dx) / dt;

    if (dragFlip) {
      const activeDrag = dragFlip;
      dragFlip = null;
      const { rawP, sheet, dir } = activeDrag;
      let shouldCommit = !cancelled && (rawP > 0.22 || (rawP > 0.08 && velocity > 0.42));
      if (sheet?.grip && e && !cancelled) {
        const speed = flick.release(e, dragSpan) * (dir === 'next' ? -1 : 1);
        // Project a short coast. Small accidental movements cannot turn a
        // page, but a deliberate reverse flick can pull it back.
        shouldCommit = rawP > 0.08 && rawP + speed * 0.115 > 0.22;
        sheet.grip.flick = Math.max(0, shouldCommit ? speed : -speed) / MAX_FLICK_SPEED;
      }

      if (sheet && (rawP === 0 || rawP === 1)) sheet.grip = undefined;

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
          startSheetTurn(s, s.index < currentSpread ? 1 : 0, now, true);
        }
        invalidate(true);
      }
      return;
    }

    if (!e || cancelled || dragMoved) return;

    if (options.onClick(e)) return;
    const rect = canvas.getBoundingClientRect();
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
  const cancelGesture = () => {
    const id = pointerId;
    if (pointerDown) {
      finishDragOrClick();
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    returnToReading();
  };
  const onWindowBlur = () => {
    if (pointerDown) cancelGesture();
  };
  const onPointerLeave = () => {
    if (tiltSpring.tHover !== 0 || tiltSpring.tx !== 0 || tiltSpring.ty !== 0) {
      resetTiltSpring(tiltSpring, false);
      invalidate(true);
    }
    if (peekTarget !== 0 || peek > 0) {
      clearPeek(false);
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
    if (document.querySelector('#cover-picker:popover-open, #book-formats:popover-open')) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' && (pointerDown || inspection.active)) {
      e.preventDefault();
      cancelGesture();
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
      clearPeek(true);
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

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('lostpointercapture', onPointerCancel);
  window.addEventListener('blur', onWindowBlur);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  function step(now: number, dtSec: number) {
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

    let peekMoving = false;
    if (reducedMotionMq.matches || inspection.active || isAnimatingBook() || dragFlip) {
      if (peek > 0 || peekTarget > 0) clearPeek(true);
    } else if (peekSpec) {
      const rate = peekTarget > peek ? 13 : 16;
      peek += (peekTarget - peek) * (1 - Math.exp(-rate * dtSec));
      peekHeight += (peekHeightTarget - peekHeight) * (1 - Math.exp(-12 * dtSec));
      if (Math.abs(peekTarget - peek) < 0.0005) peek = peekTarget;
      if (Math.abs(peekHeightTarget - peekHeight) < 0.001) peekHeight = peekHeightTarget;
      if (peek === 0 && peekTarget === 0) {
        if (peekSpec.sheet) peekSpec.sheet.hover = undefined;
        peekSpec = null;
      } else {
        peekMoving = peek !== peekTarget || (peek > 0 && peekHeight !== peekHeightTarget);
      }
    }

    const frontPeekDelta =
      peekSpec?.kind === 'front-cover' ? (peekSpec.dir === 'next' ? 1 : -1) * peek * COVER_PEEK : 0;
    const backPeekDelta =
      peekSpec?.kind === 'back-cover' ? (peekSpec.dir === 'next' ? 1 : -1) * peek * COVER_PEEK : 0;
    const effectiveFrontP = clamp(frontCoverP + frontPeekDelta, 0, 1);
    const effectiveBackP = clamp(backCoverP + backPeekDelta, 0, 1);
    const openOnly = clamp(effectiveFrontP - effectiveBackP, 0, 1);
    const restOpenOnly = clamp(frontCoverP - backCoverP, 0, 1);
    const wasZooming = zoom !== targetZoom;
    if (wasZooming) {
      zoom = lerp(zoom, targetZoom, 1 - Math.exp(-18 * dtSec));
      if (reducedMotionMq.matches || Math.abs(targetZoom - zoom) < 0.0005) zoom = targetZoom;
    }
    const scale = fit * zoom * lerp(size.closedScale, size.openedScale, restOpenOnly);
    scaleGroup.scale.setScalar(scale);

    if (peekSpec?.kind === 'sheet' && peekSpec.sheet) {
      const s = peekSpec.sheet;
      const nextDir = peekSpec.dir === 'next';
      s.hover =
        peek > 0
          ? {
              progress: nextDir ? peek * SHEET_PEEK : 1 - peek * SHEET_PEEK,
              // Negative load on 'next' (positive on 'prev') counteracts gravity sag so
              // the free outer edge curls gently upward; negating height keeps the hovered corner leading.
              curl: (nextDir ? -1 : 1) * peek * SHEET_PEEK_CURL,
              height: -peekHeight,
            }
          : undefined;
    }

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
          if (sheet.stock === 'archive') stepArchiveTurn(sheet, t);
          else sheet.progress = lerp(sheet.startProgress, sheet.targetProgress, easeInOutCubic(t));
          if (t >= 1) {
            sheet.recoil = 0;
            sheet.progress = sheet.targetProgress;
            sheet.grip = undefined;
          } else {
            sheetsMoving = true;
          }
        } else {
          // Staggered sheet waiting for its start delay
          sheetsMoving = true;
        }
      }

      const p = sheetPose(sheet).progress;
      const rightStackY = PAPER_BASE_Y + (paperSheets.length - sheet.index) * SHEET_STEP_Y;
      const leftStackY = PAPER_BASE_Y + sheet.index * SHEET_STEP_Y;
      const liftArc = Math.sin(Math.PI * p) * (0.026 + gutter);
      // Ride the ring around the spine, keeping the sheet root and the
      // punched margin on the same side throughout the turn.
      sheet.group.position.x = gutter * Math.cos(Math.PI * p);
      sheet.group.position.y = lerp(rightStackY, leftStackY, p) + liftArc;

      if (sheet.stock === 'archive') {
        // Centre each leaf within its slot on both sides of the ring.
        // Play in the bores lets the sheets fan out slightly when open.
        sheet.group.position.y += (0.5 - p) * (SHEET_STEP_Y + archiveThickness(size));
        const level = sheet.index - (paperSheets.length + 1) / 2;
        sheet.group.position.x += level * 0.003 * openOnly * (1 - Math.sin(Math.PI * p));
      }
      deformPaperSheet(size, sheet, openOnly, p === 0 ? rightTemplate : p === 1 ? leftTemplate : undefined);
      if (p === 0) rightTemplate ??= sheet;
      if (p === 1) leftTemplate ??= sheet;
      if (p === 1 && sheet.index === firstSpread) firstSpread++;
      if (p > 0) lastSpread = sheet.index + 1;
    });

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
    const lift = inspection.place(COVER_W * (0.5 + restOpenOnly * 0.5) + extraWidth, COVER_H * 0.5, scale);

    const needsMoreFrames =
      frontMoving ||
      backMoving ||
      sheetsMoving ||
      peekMoving ||
      centerMoving ||
      tiltMoving ||
      rotating ||
      zoom !== targetZoom;

    return {
      frontCoverP: effectiveFrontP,
      backCoverP: effectiveBackP,
      openOnly,
      firstSpread,
      lastSpread,
      scale,
      wasZooming,
      needsMoreFrames,
      bookCenterX,
      lift,
      hover: tiltSpring.hover,
      toolbarSlope,
    };
  }

  return {
    camera,
    updateCameraFit,
    step,
    next,
    prev,
    goToSpread,
    isAnimatingBook,
    get dragging() {
      return !!dragFlip;
    },
    get inspecting() {
      return inspection.active;
    },
    get spread() {
      return currentSpread;
    },
    cancelGesture,
    setZoom(percent) {
      if (!Number.isFinite(percent)) return;
      targetZoom = clamp(percent, zoomRange.min, zoomRange.max) / 100;
      invalidate(true);
    },

    destroy() {
      window.clearTimeout(wheelResetTimer);
      window.clearTimeout(closeSoundTimer);
      closeSoundTimer = 0;
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('lostpointercapture', onPointerCancel);
      window.removeEventListener('blur', onWindowBlur);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
    },
  };
}
