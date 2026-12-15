/**
 * Designer Passport 3.0 — Rigid Hinge 3D Flip Engine & Mobile Single-Page Booklet Controller
 *
 * Physical book model:
 * - 7 sheets (sheet-0 .. sheet-6) = 14 faces (0 .. 13)
 * - 8 spreads (0 .. 7):
 *   0: cover       (closed-front, face 0)
 *   1: profile     (faces 1, 2)
 *   2: work-a      (faces 3, 4)
 *   3: work-b      (faces 5, 6)
 *   4: experience  (faces 7, 8)
 *   5: skills      (faces 9, 10)
 *   6: contact     (faces 11, 12)
 *   7: back        (closed-back, face 13)
 */

import {
  createPassportSfx,
  type PassportSfxApi,
  type PassportSfxEvent,
} from './passport-sfx';
import {
  createTiltSpring,
  resetTiltSpring,
  stepTiltSpring,
} from './tilt-spring';

export type { PassportSfxApi, PassportSfxEvent };

export interface PassportSpreadMeta {
  index: number;
  id: string;
  labelEn: string;
  labelTh: string;
}

export const PASSPORT_SPREADS: readonly PassportSpreadMeta[] = [
  { index: 0, id: 'cover', labelEn: 'Cover', labelTh: 'หน้าปก' },
  { index: 1, id: 'profile', labelEn: 'Profile', labelTh: 'ประวัติ' },
  { index: 2, id: 'work-a', labelEn: 'Work I', labelTh: 'ผลงาน I' },
  { index: 3, id: 'work-b', labelEn: 'Work II', labelTh: 'ผลงาน II' },
  { index: 4, id: 'experience', labelEn: 'Experience', labelTh: 'ประสบการณ์' },
  { index: 5, id: 'skills', labelEn: 'Skills', labelTh: 'ทักษะ' },
  { index: 6, id: 'contact', labelEn: 'Contact', labelTh: 'ติดต่อ' },
  { index: 7, id: 'back', labelEn: 'Back', labelTh: 'ปกหลัง' },
] as const;

export const PROJECT_TO_SPREAD: Record<string, number> = {
  k2o: 2,
  'startup-standup': 2,
  'thumbnails-posters': 2,
  'visual-content': 2,
  infographic: 3,
  '16-personalities': 3,
  'sybil-husky': 3,
};

const VISITED_STORAGE_KEY = 'pp-visited-projects';
const HASH_PREFIX = '#passport-';
const SHEET_COUNT = 7;
const FACE_COUNT = 14;
const MAX_SPREAD = 7;
const MOBILE_BP = '(max-width: 767px)';
const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, summary, [data-open-case], [data-no-flip], [role="button"]';

export interface PassportEngineController {
  goToSpread(spreadIdOrIndex: string | number, opts?: { instant?: boolean; silent?: boolean }): void;
  goToFace(faceIndex: number, opts?: { instant?: boolean; silent?: boolean }): void;
  next(): void;
  prev(): void;
  getSpread(): number;
  getFace(): number;
  isMobile(): boolean;
  sfx: PassportSfxApi;
  destroy(): void;
}

declare global {
  interface Window {
    __passportSfx?: PassportSfxApi;
    __passportGoTo?: (spreadIdOrIndex: string | number) => void;
    __passportEngine?: PassportEngineController;
    __passportSetFlipProgress?: (
      fromSpread: number,
      toSpread: number,
      progress: number | null,
    ) => void;
  }
}

/* ── Visited Projects Persistence ── */
function loadVisitedSlugs(): Set<string> {
  try {
    const raw = localStorage.getItem(VISITED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((s): s is string => typeof s === 'string'));
    }
  } catch {}
  return new Set();
}

function saveVisitedSlugs(set: Set<string>) {
  try {
    localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify([...set]));
  } catch {}
}

function markSlugVisited(slug: string, set: Set<string>) {
  if (!slug) return;
  set.add(slug);
  saveVisitedSlugs(set);
  document.querySelectorAll<HTMLElement>(`[data-open-case="${CSS.escape(slug)}"]`).forEach((el) => {
    el.setAttribute('data-visited', 'true');
  });
}

function restoreVisitedBadges(set: Set<string>) {
  set.forEach((slug) => {
    document.querySelectorAll<HTMLElement>(`[data-open-case="${CSS.escape(slug)}"]`).forEach((el) => {
      el.setAttribute('data-visited', 'true');
    });
  });
}

/* ── Spread / Face Helpers ── */
function resolveSpreadIndex(input: string | number): number {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return Math.max(0, Math.min(MAX_SPREAD, Math.round(input)));
  }
  const str = String(input).trim().toLowerCase();
  const asNum = Number(str);
  if (str !== '' && Number.isFinite(asNum)) {
    return Math.max(0, Math.min(MAX_SPREAD, Math.round(asNum)));
  }
  const found = PASSPORT_SPREADS.find((s) => s.id === str);
  return found ? found.index : 0;
}

function spreadToFirstFace(spread: number): number {
  if (spread <= 0) return 0;
  if (spread >= MAX_SPREAD) return FACE_COUNT - 1;
  return spread * 2 - 1;
}

function faceToSpread(face: number): number {
  if (face <= 0) return 0;
  if (face >= FACE_COUNT - 1) return MAX_SPREAD;
  return Math.ceil(face / 2);
}

function parseHashSpread(): number | null {
  const hash = window.location.hash;
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
  const id = hash.slice(HASH_PREFIX.length).trim().toLowerCase();
  const found = PASSPORT_SPREADS.find((s) => s.id === id);
  return found ? found.index : null;
}

/* ── Main Engine Initializer ── */
export function initPassportEngine(rootEl?: HTMLElement | null): PassportEngineController | null {
  const desk = rootEl ?? document.querySelector<HTMLElement>('[data-pp-desk]');
  const book = desk?.querySelector<HTMLElement>('[data-pp-book]') ?? document.querySelector<HTMLElement>('[data-pp-book]');
  if (!desk || !book) return null;

  // Prevent double initialization
  if (window.__passportEngine) {
    window.__passportEngine.destroy();
  }

  const sheets = [...book.querySelectorAll<HTMLElement>('[data-pp-sheet]')].sort(
    (a, b) => Number(a.dataset.ppSheet) - Number(b.dataset.ppSheet),
  );
  const faces = [...book.querySelectorAll<HTMLElement>('[data-pp-face]')].sort(
    (a, b) => Number(a.dataset.ppFace) - Number(b.dataset.ppFace),
  );

  const announcer = desk.querySelector<HTMLElement>('[data-pp-announcer]');
  const pagerNum = desk.querySelector<HTMLElement>('[data-pp-pager-num]');
  const pagerTitle = desk.querySelector<HTMLElement>('[data-pp-pager-title]');
  const mobileDrawer = desk.querySelector<HTMLDialogElement>('[data-pp-mobile-drawer]');
  const indexFlap = desk.querySelector<HTMLElement>('[data-pp-index-flap]');

  const mobileMq = window.matchMedia(MOBILE_BP);
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerMq = window.matchMedia('(pointer: fine)');
  const stage = desk.querySelector<HTMLElement>('[data-pp-stage]') ?? book.parentElement;

  const sfx = createPassportSfx();
  window.__passportSfx = sfx;

  const visitedSlugs = loadVisitedSlugs();
  restoreVisitedBadges(visitedSlugs);

  let isMobile = mobileMq.matches;
  let currentSpread = 0;
  let currentFace = 0;
  let flipTimers: number[] = [];
  const abortController = new AbortController();
  const { signal } = abortController;

  /* ── Closed-Cover Motion-Primitives Spring Tilt & Spotlight Tracking ── */
  const tilt = createTiltSpring();
  let tiltRaf = 0;
  let tiltLastTime = 0;

  const applyTiltVars = () => {
    const rx = (tilt.y * 9).toFixed(3);
    const ry = (-tilt.x * 9).toFixed(3);
    const lift = (-4 * tilt.hover).toFixed(2);
    const scale = (1 + 0.014 * tilt.hover).toFixed(4);
    const shX = (-tilt.x * 16).toFixed(2);
    const shY = (3 - tilt.y * 9).toFixed(2);

    book.style.setProperty('--tilt-x', tilt.x.toFixed(4));
    book.style.setProperty('--tilt-y', tilt.y.toFixed(4));
    book.style.setProperty('--tilt-rx', `${rx}deg`);
    book.style.setProperty('--tilt-ry', `${ry}deg`);
    book.style.setProperty('--tilt-lift', `${lift}px`);
    book.style.setProperty('--tilt-scale', scale);
    book.style.setProperty('--shadow-ox', `${shX}px`);
    book.style.setProperty('--shadow-oy', `${shY}px`);
  };

  const stepTilt = (now: number) => {
    const dt = tiltLastTime ? (now - tiltLastTime) / 1000 : 1 / 60;
    tiltLastTime = now;
    const active = stepTiltSpring(tilt, dt);
    applyTiltVars();

    if (!active) {
      if (tilt.tHover === 0) book.classList.remove('is-tilting');
      tiltRaf = 0;
      tiltLastTime = 0;
      return;
    }
    tiltRaf = window.requestAnimationFrame(stepTilt);
  };

  const resetTilt = (immediate = false) => {
    resetTiltSpring(tilt, immediate);
    if (immediate) {
      if (tiltRaf) {
        window.cancelAnimationFrame(tiltRaf);
        tiltRaf = 0;
      }
      tiltLastTime = 0;
      applyTiltVars();
      book.classList.remove('is-tilting');
    } else if (!tiltRaf) {
      tiltLastTime = performance.now();
      tiltRaf = window.requestAnimationFrame(stepTilt);
    }
  };

  /* ── Ephemeral 8-Strip Chained 3D Curved Page-Flip Rig (Inner Paper Sheets 1..5 Only) ── */
  const STRIP_COUNT = 8;
  const isCoverSheet = (sheetIdx: number) => sheetIdx === 0 || sheetIdx === SHEET_COUNT - 1;

  interface CurveRigState {
    sheetIdx: number;
    dir: 'next' | 'prev';
    overlay: HTMLElement;
    cast: HTMLElement;
    segs: HTMLElement[];
    frontLights: HTMLElement[];
    backLights: HTMLElement[];
    rafId: number;
    progress: number;
    onCommit?: () => void;
  }
  let curveRig: CurveRigState | null = null;

  const sanitizeClone = (sourceFace: HTMLElement): HTMLElement => {
    const clone = sourceFace.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.setAttribute('inert', '');
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.add('is-visible');
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    clone.querySelectorAll('.pp-cover-pill').forEach((el) => el.remove());
    return clone;
  };

  const destroyCurveRig = (commit = false) => {
    if (!curveRig) return;
    const rig = curveRig;
    curveRig = null;
    if (rig.rafId) window.cancelAnimationFrame(rig.rafId);

    // Commit final real-sheet transform WHILE `.is-curve-hidden` (`transition: none !important`)
    // is still applied, then force reflow so CSS NEVER plays a second (double) flip transition!
    const sheetEl = sheets[rig.sheetIdx];
    if (commit && rig.onCommit) {
      rig.onCommit();
      if (sheetEl) void sheetEl.offsetWidth;
    }

    rig.overlay.remove();
    rig.cast.remove();
    if (sheetEl) sheetEl.classList.remove('is-curve-hidden');
    book.classList.remove('is-curve-flipping');
  };

  const mountCurveRig = (sheetIdx: number, dir: 'next' | 'prev'): CurveRigState | null => {
    destroyCurveRig(true);
    if (isCoverSheet(sheetIdx)) return null;
    const sheetEl = sheets[sheetIdx];
    if (!sheetEl) return null;
    const frontFace = sheetEl.querySelector<HTMLElement>('.pp-face--front');
    const backFace = sheetEl.querySelector<HTMLElement>('.pp-face--back');
    if (!frontFace || !backFace) return null;

    const pageW = Math.max(120, parseFloat(getComputedStyle(book).width) / 2);
    const stripW = pageW / STRIP_COUNT;
    const isCover = sheetIdx === 0 || sheetIdx === SHEET_COUNT - 1;

    const overlay = document.createElement('div');
    overlay.className = 'pp-curve-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.setProperty('--strip-w', `${stripW.toFixed(3)}px`);
    overlay.style.setProperty('--page-w', `${pageW.toFixed(3)}px`);
    overlay.style.setProperty('--outer-r', isCover ? '26px' : '20px');

    const cast = document.createElement('div');
    cast.className = 'pp-curve-cast';
    cast.setAttribute('aria-hidden', 'true');

    const segs: HTMLElement[] = [];
    const frontLights: HTMLElement[] = [];
    const backLights: HTMLElement[] = [];
    let parentEl: HTMLElement = overlay;

    for (let i = 0; i < STRIP_COUNT; i++) {
      const seg = document.createElement('div');
      seg.className = 'pp-curve-seg';
      seg.dataset.seg = String(i);

      // Front face strip slice (i = 0 near spine -> i = 7 outer right fore-edge)
      // Compensate for -1px left overlap on i > 0 so artwork aligns subpixel-exact
      const sFront = document.createElement('div');
      sFront.className = 'pp-strip-face pp-strip-face--front';
      const vpFront = document.createElement('div');
      vpFront.className = 'pp-strip-viewport';
      const frontLeftPad = i === 0 ? 0 : 1;
      vpFront.style.left = `${(-i * stripW + frontLeftPad).toFixed(3)}px`;
      vpFront.appendChild(sanitizeClone(frontFace));
      const fLight = document.createElement('div');
      fLight.className = 'pp-strip-light';
      sFront.append(vpFront, fLight);

      // Back face strip slice (when flipped -180deg, i=0 is right spine edge, i=7 is outer left edge)
      const sBack = document.createElement('div');
      sBack.className = 'pp-strip-face pp-strip-face--back';
      const vpBack = document.createElement('div');
      vpBack.className = 'pp-strip-viewport';
      const backLeftPad = i === STRIP_COUNT - 1 ? 0 : 1;
      vpBack.style.left = `${(-(STRIP_COUNT - 1 - i) * stripW + backLeftPad).toFixed(3)}px`;
      vpBack.appendChild(sanitizeClone(backFace));
      const bLight = document.createElement('div');
      bLight.className = 'pp-strip-light';
      sBack.append(vpBack, bLight);

      seg.append(sFront, sBack);
      parentEl.appendChild(seg);
      parentEl = seg;

      segs.push(seg);
      frontLights.push(fLight);
      backLights.push(bLight);
    }

    sheetEl.classList.add('is-curve-hidden');
    book.classList.add('is-curve-flipping');
    book.append(cast, overlay);

    curveRig = {
      sheetIdx,
      dir,
      overlay,
      cast,
      segs,
      frontLights,
      backLights,
      rafId: 0,
      progress: dir === 'next' ? 0 : 1,
    };
    return curveRig;
  };

  const renderCurveRig = (pRaw: number) => {
    if (!curveRig) return;
    const p = Math.max(0, Math.min(1, pRaw));
    curveRig.progress = p;

    const arch = Math.sin(Math.PI * p);
    const sign = curveRig.dir === 'next' ? 1 : -1;
    const baseAngle = -180 * p;
    // The spine leads the turn and the free edge follows with a softer curl.
    const travel = sign > 0 ? p : 1 - p;
    const curl = sign * arch * (46 + 10 * Math.sin(2 * Math.PI * travel));

    const lightColor = (angleDeg: number, isBack: boolean): string => {
      const rad = (angleDeg * Math.PI) / 180;
      const lit = Math.cos(isBack ? rad - Math.PI + 0.42 : rad + 0.42);
      const shade = Math.max(0, -lit) * 0.28 * (0.3 + 0.7 * arch);
      const glint = Math.pow(Math.max(0, lit), 5) * 0.18 * arch;
      return glint > shade
        ? `rgb(255 255 255 / ${glint.toFixed(3)})`
        : `rgb(10 14 24 / ${shade.toFixed(3)})`;
    };

    // Sample the tangent at each strip centre and share lighting at the joints.
    const edgeAngles = Array.from({ length: STRIP_COUNT + 1 }, (_, index) => {
      const u = index / STRIP_COUNT;
      return baseAngle + curl * (u * (0.72 + 0.28 * u) - 0.45);
    });
    let previousAngle = 0;
    for (let i = 0; i < STRIP_COUNT; i++) {
      const angle = (edgeAngles[i] + edgeAngles[i + 1]) / 2;
      curveRig.segs[i].style.transform = `rotateY(${(angle - previousAngle).toFixed(3)}deg)`;
      previousAngle = angle;
      const f0 = lightColor(edgeAngles[i], false);
      const f1 = lightColor(edgeAngles[i + 1], false);
      curveRig.frontLights[i].style.background = `linear-gradient(90deg, ${f0}, ${f1})`;

      // On back face (rotated 180deg), local left->right runs from outer edge (i+1) to spine (i)
      const b0 = lightColor(edgeAngles[i + 1], true);
      const b1 = lightColor(edgeAngles[i], true);
      curveRig.backLights[i].style.background = `linear-gradient(90deg, ${b0}, ${b1})`;
    }

    // Dynamic cast shadow across underlying spread
    const castCenter = 50 + 44 * Math.cos(Math.PI * p);
    const penumbra = 6 + 21 * arch;
    curveRig.cast.style.opacity = String(arch * 0.21);
    curveRig.cast.style.background = `linear-gradient(90deg,
      transparent ${castCenter - penumbra}%,
      rgba(18, 14, 25, 0.88) ${castCenter}%,
      transparent ${castCenter + penumbra * 1.25}%)`;
  };

  const animateCurveFlip = (
    sheetIdx: number,
    dir: 'next' | 'prev',
    fromP: number,
    toP: number,
    onCommit: () => void,
    durationMs = 590,
  ) => {
    const rig = curveRig && curveRig.sheetIdx === sheetIdx ? curveRig : mountCurveRig(sheetIdx, dir);
    if (!rig) {
      onCommit();
      return;
    }
    rig.dir = dir;
    rig.onCommit = onCommit;
    if (rig.rafId) window.cancelAnimationFrame(rig.rafId);

    const dist = Math.abs(toP - fromP);
    const totalMs = Math.max(160, durationMs * Math.max(0.35, dist));
    const startTime = performance.now();

    const tick = (now: number) => {
      if (!curveRig || curveRig !== rig) return;
      const t = Math.max(0, Math.min(1, (now - startTime) / totalMs));
      const eased = t * t * (3 - 2 * t);
      const p = fromP + (toP - fromP) * eased;
      renderCurveRig(p);

      if (t < 1) {
        rig.rafId = window.requestAnimationFrame(tick);
      } else {
        destroyCurveRig(true);
      }
    };

    renderCurveRig(fromP);
    rig.rafId = window.requestAnimationFrame(tick);
  };

  const clearFlipTimers = () => {
    flipTimers.forEach((id) => window.clearTimeout(id));
    flipTimers = [];
  };

  const syncReducedMotion = () => {
    desk.dataset.reducedMotion = reducedMotionMq.matches ? 'true' : 'false';
  };

  const syncVisibility = () => {
    desk.classList.toggle('is-doc-hidden', document.hidden);
  };

  const updateHash = (spread: number, closedSlug?: string) => {
    const hash = window.location.hash;
    // The shared reader writes a gallery fallback on close. Only accept that event's fallback.
    const readerFallback = closedSlug && (hash === '#work' || hash === '#' + closedSlug);
    if (hash && !readerFallback && !hash.startsWith(HASH_PREFIX)) return;
    const meta = PASSPORT_SPREADS[spread];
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

  const syncA11yAndUi = (announce = true) => {
    const meta = PASSPORT_SPREADS[currentSpread] ?? PASSPORT_SPREADS[0];
    const bookState =
      currentSpread === 0 ? 'closed-front' : currentSpread === MAX_SPREAD ? 'closed-back' : 'open';

    book.dataset.layout = isMobile ? 'mobile' : 'desktop';
    book.dataset.spread = String(currentSpread);
    book.dataset.spreadId = meta.id;
    desk.querySelectorAll<HTMLAnchorElement>('[data-pp-switch-3d]').forEach((link) => {
      link.href = currentSpread === 0 ? '/' : '/' + HASH_PREFIX + meta.id;
    });
    book.dataset.face = String(currentFace);
    book.dataset.bookState = bookState;

    // Only paper contributes to the stacks. Each leather edge travels with its board.
    const paperCount = SHEET_COUNT - 2;
    const leftPages = Math.min(paperCount, Math.max(0, currentSpread - 1));
    book.style.setProperty('--left-pages', String(leftPages));
    book.style.setProperty('--right-pages', String(paperCount - leftPages));

    // Visible faces + inert management
    const visibleFaces = new Set<number>();
    if (isMobile) {
      visibleFaces.add(currentFace);
    } else if (currentSpread === 0) {
      visibleFaces.add(0);
    } else if (currentSpread === MAX_SPREAD) {
      visibleFaces.add(FACE_COUNT - 1);
    } else {
      visibleFaces.add(currentSpread * 2 - 1);
      visibleFaces.add(currentSpread * 2);
    }

    faces.forEach((faceEl) => {
      const idx = Number(faceEl.dataset.ppFace);
      const isVisible = visibleFaces.has(idx);
      faceEl.classList.toggle('is-visible', isVisible);
      faceEl.classList.toggle('is-active-spread', isVisible);
      faceEl.setAttribute('aria-hidden', String(!isVisible));
      if ('inert' in faceEl) {
        (faceEl as HTMLElement & { inert: boolean }).inert = !isVisible;
      } else if (!isVisible) {
        faceEl.setAttribute('inert', '');
      } else {
        faceEl.removeAttribute('inert');
      }
    });

    // Update Prev / Next disabled states
    const atStart = isMobile ? currentFace <= 0 : currentSpread <= 0;
    const atEnd = isMobile ? currentFace >= FACE_COUNT - 1 : currentSpread >= MAX_SPREAD;
    desk.querySelectorAll<HTMLButtonElement>('[data-pp-prev]').forEach((btn) => {
      btn.disabled = atStart;
    });
    desk.querySelectorAll<HTMLButtonElement>('[data-pp-next]').forEach((btn) => {
      btn.disabled = atEnd;
    });

    // Update pager readout
    if (pagerNum) {
      pagerNum.textContent = isMobile
        ? `${String(currentFace + 1).padStart(2, '0')} / ${String(FACE_COUNT).padStart(2, '0')}`
        : `${String(currentSpread).padStart(2, '0')} · ${String(MAX_SPREAD).padStart(2, '0')}`;
    }
    if (pagerTitle) {
      const lang = document.documentElement.dataset.lang === 'th' ? 'th' : 'en';
      pagerTitle.textContent = lang === 'th' ? meta.labelTh : meta.labelEn;
    }

    // Update Index Flap + Topbar Work active state
    desk.querySelectorAll<HTMLElement>('[data-pp-goto]').forEach((btn) => {
      const target = resolveSpreadIndex(btn.dataset.ppGoto ?? '0');
      const isActive =
        btn.dataset.ppNavGroup === 'work'
          ? currentSpread === 2 || currentSpread === 3
          : target === currentSpread;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    if (announce && announcer) {
      announcer.textContent = isMobile
        ? `Page ${currentFace + 1} of ${FACE_COUNT}: ${meta.labelEn}`
        : `Spread ${currentSpread} of ${MAX_SPREAD}: ${meta.labelEn}`;
    }
  };

  const applyDesktopSheetTransforms = (
    prevSpread: number,
    targetSpread: number,
    instant = false,
    fromDragP?: number,
  ) => {
    clearFlipTimers();
    resetTilt(true);

    const reduced = reducedMotionMq.matches || instant;
    const delta = Math.abs(targetSpread - prevSpread);

    // Single-sheet inner paper flip (sheets 1..5): 8-strip chained 3D curved paper bend!
    if (!reduced && delta === 1) {
      const forward = targetSpread > prevSpread;
      const turningIdx = forward ? prevSpread : targetSpread;

      if (!isCoverSheet(turningIdx)) {
        const startP = typeof fromDragP === 'number' ? fromDragP : forward ? 0 : 1;
        const endP = forward ? 1 : 0;

        // If another curve flip was mid-flight, commit it cleanly first
        if (curveRig && curveRig.sheetIdx !== turningIdx) {
          destroyCurveRig(true);
        }
        book.classList.remove('is-hardcover-animating');

        // Keep all non-turning sheets at their exact resting transforms & z-indices
        sheets.forEach((sheet, i) => {
          if (i === turningIdx) return;
          const flipped = i < targetSpread;
          sheet.classList.remove('is-dragging', 'is-turning', 'is-hardcover-turn', 'is-curve-hidden');
          sheet.style.removeProperty('--drag-angle');
          sheet.style.removeProperty('--fold-opacity');
          sheet.style.transitionDelay = '0ms';
          sheet.classList.toggle('is-flipped', flipped);
          sheet.style.zIndex = String(flipped ? i + 1 : SHEET_COUNT - i);
        });

        const turningSheet = sheets[turningIdx];
        if (turningSheet) {
          turningSheet.classList.remove('is-dragging', 'is-turning', 'is-hardcover-turn');
          turningSheet.style.removeProperty('--drag-angle');
          turningSheet.style.removeProperty('--fold-opacity');
          turningSheet.style.transitionDelay = '0ms';
        }

        animateCurveFlip(
          turningIdx,
          forward ? 'next' : 'prev',
          startP,
          endP,
          () => {
            if (turningSheet) {
              turningSheet.classList.toggle('is-flipped', forward);
              turningSheet.style.zIndex = String(forward ? turningIdx + 1 : SHEET_COUNT - turningIdx);
            }
          },
        );
        return;
      }

      // Single-sheet HARDCOVER flip (sheet-0 Front Cover or sheet-6 Back Cover):
      // Rigid, thick, straight 1-piece hardcover board turn (never bends like paper!).
      destroyCurveRig(true);
      book.classList.add('is-hardcover-animating');

      sheets.forEach((sheet, i) => {
        const flipped = i < targetSpread;
        sheet.classList.remove('is-dragging', 'is-curve-hidden');
        sheet.style.removeProperty('--drag-angle');
        sheet.style.removeProperty('--fold-opacity');
        sheet.style.transitionDelay = '0ms';

        if (i !== turningIdx) {
          sheet.classList.remove('is-turning', 'is-hardcover-turn');
          sheet.classList.toggle('is-flipped', flipped);
          sheet.style.zIndex = String(flipped ? i + 1 : SHEET_COUNT - i);
          return;
        }

        sheet.classList.add('is-turning', 'is-hardcover-turn');
        sheet.style.zIndex = '28';
        sheet.classList.toggle('is-flipped', flipped);

        const settle = window.setTimeout(() => {
          sheet.classList.remove('is-turning', 'is-hardcover-turn');
          sheet.style.zIndex = String(flipped ? i + 1 : SHEET_COUNT - i);
          book.classList.remove('is-hardcover-animating');
        }, 740);
        flipTimers.push(settle);
      });
      return;
    }

    // Immediate or multi-spread staggered flip
    destroyCurveRig(true);
    const touchesCover =
      !reduced &&
      (prevSpread === 0 || targetSpread === 0 || prevSpread === MAX_SPREAD || targetSpread === MAX_SPREAD);
    book.classList.toggle('is-hardcover-animating', touchesCover);

    let maxSettleMs = 0;
    sheets.forEach((sheet, i) => {
      const shouldBeFlipped = i < targetSpread;
      const wasFlipped = i < prevSpread;
      const isChanging = shouldBeFlipped !== wasFlipped;

      sheet.classList.remove('is-dragging', 'is-curve-hidden', 'is-hardcover-turn');
      sheet.style.removeProperty('--drag-angle');
      sheet.style.removeProperty('--fold-opacity');

      if (reduced || !isChanging) {
        sheet.classList.remove('is-turning');
        sheet.style.zIndex = String(shouldBeFlipped ? i + 1 : SHEET_COUNT - i);
        sheet.classList.toggle('is-flipped', shouldBeFlipped);
        sheet.style.transitionDelay = '0ms';
        return;
      }

      // Multi-spread jump: stagger each turning sheet cleanly
      const forward = targetSpread > prevSpread;
      const order = forward ? i - prevSpread : prevSpread - 1 - i;
      const delay = Math.max(0, order) * 65;

      sheet.classList.add('is-turning');
      if (isCoverSheet(i)) sheet.classList.add('is-hardcover-turn');
      sheet.style.zIndex = String(20 + (SHEET_COUNT - order));
      sheet.style.transitionDelay = `${delay}ms`;
      sheet.classList.toggle('is-flipped', shouldBeFlipped);

      const settleMs = delay + 720;
      if (settleMs > maxSettleMs) maxSettleMs = settleMs;
      const settle = window.setTimeout(() => {
        sheet.classList.remove('is-turning', 'is-hardcover-turn');
        sheet.style.transitionDelay = '0ms';
        sheet.style.zIndex = String(shouldBeFlipped ? i + 1 : SHEET_COUNT - i);
      }, settleMs);
      flipTimers.push(settle);
    });

    if (touchesCover && maxSettleMs > 0) {
      const coverDone = window.setTimeout(() => {
        book.classList.remove('is-hardcover-animating');
      }, maxSettleMs + 20);
      flipTimers.push(coverDone);
    }
  };

  const applyMobileFacePositions = (instant = false) => {
    book.classList.toggle('is-instant', instant || reducedMotionMq.matches);
    faces.forEach((faceEl) => {
      const idx = Number(faceEl.dataset.ppFace);
      const offset = idx - currentFace;
      if (offset === 0 && faceEl.dataset.mobilePos !== 'current') faceEl.scrollTop = 0;
      faceEl.dataset.mobilePos = offset === 0 ? 'current' : offset < 0 ? 'prev' : 'next';
      faceEl.style.removeProperty('--swipe-x');
    });
    if (instant) {
      requestAnimationFrame(() => book.classList.remove('is-instant'));
    }
  };

  const goToSpread = (
    spreadIdOrIndex: string | number,
    opts: { instant?: boolean; silent?: boolean; fromDragP?: number } = {},
  ) => {
    const target = resolveSpreadIndex(spreadIdOrIndex);
    const prevSpread = currentSpread;

    if (isMobile) {
      const targetFace = spreadToFirstFace(target);
      goToFace(targetFace, opts);
      return;
    }

    currentSpread = target;
    currentFace = spreadToFirstFace(target);

    if (prevSpread !== target && !opts.silent) {
      sfx.play('flip');
      if (target === 4) {
        const stampTimer = window.setTimeout(() => sfx.play('stamp'), 340);
        flipTimers.push(stampTimer);
      }
    }

    applyDesktopSheetTransforms(prevSpread, target, Boolean(opts.instant), opts.fromDragP);
    syncA11yAndUi(!opts.instant);
    updateHash(currentSpread);
  };

  const goToFace = (faceIndex: number, opts: { instant?: boolean; silent?: boolean } = {}) => {
    const clamped = Math.max(0, Math.min(FACE_COUNT - 1, Math.round(faceIndex)));
    const prevFace = currentFace;

    if (!isMobile) {
      goToSpread(faceToSpread(clamped), opts);
      return;
    }

    currentFace = clamped;
    currentSpread = faceToSpread(clamped);

    if (prevFace !== clamped && !opts.silent) {
      sfx.play('flip');
    }

    applyMobileFacePositions(Boolean(opts.instant));
    syncA11yAndUi(!opts.instant);
    updateHash(currentSpread);
  };

  const next = () => {
    if (isMobile) {
      if (currentFace < FACE_COUNT - 1) goToFace(currentFace + 1);
    } else if (currentSpread < MAX_SPREAD) {
      goToSpread(currentSpread + 1);
    }
  };

  const prev = () => {
    if (isMobile) {
      if (currentFace > 0) goToFace(currentFace - 1);
    } else if (currentSpread > 0) {
      goToSpread(currentSpread - 1);
    }
  };

  /* ── Pointer Drag-to-Flip (Desktop 3D & Mobile Swipe) ── */
  let dragState: {
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    startedOnInteractive: boolean;
    dragging: boolean;
    direction: 'next' | 'prev' | null;
    activeSheet: HTMLElement | null;
    progress: number;
  } | null = null;

  const resetDrag = () => {
    if (dragState?.activeSheet) {
      dragState.activeSheet.classList.remove('is-dragging');
      dragState.activeSheet.style.removeProperty('--drag-angle');
      dragState.activeSheet.style.removeProperty('--fold-opacity');
    }
    if (isMobile) {
      faces.forEach((f) => {
        f.classList.remove('is-swiping');
        f.style.removeProperty('--swipe-x');
      });
    }
    book.classList.remove('is-dragging');
    dragState = null;
  };

  /* ── Closed-Cover 3D Hover Tilt Listeners (Desktop Fine Pointer) ── */
  if (stage) {
    stage.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        if (
          isMobile ||
          reducedMotionMq.matches ||
          !finePointerMq.matches ||
          dragState?.dragging ||
          curveRig ||
          (currentSpread !== 0 && currentSpread !== MAX_SPREAD)
        ) {
          return;
        }
        const activeCover = currentSpread === 0 ? sheets[0] : sheets[SHEET_COUNT - 1];
        const rect = (activeCover ?? book).getBoundingClientRect();
        if (
          e.clientX < rect.left - 36 ||
          e.clientX > rect.right + 36 ||
          e.clientY < rect.top - 36 ||
          e.clientY > rect.bottom + 36
        ) {
          if (tilt.tHover > 0) resetTilt(false);
          return;
        }
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        tilt.tx = Math.max(-1, Math.min(1, nx));
        tilt.ty = Math.max(-1, Math.min(1, ny));
        tilt.tHover = 1;
        book.classList.add('is-tilting');
        if (!tiltRaf) {
          tiltLastTime = performance.now();
          tiltRaf = window.requestAnimationFrame(stepTilt);
        }
      },
      { signal },
    );

    stage.addEventListener(
      'pointerleave',
      () => {
        if (tilt.tHover > 0) resetTilt(false);
      },
      { signal },
    );
  }

  // Native image drags cancel the page gesture before pointerup.
  book.addEventListener('dragstart', (e) => {
    if (e.target instanceof HTMLImageElement) e.preventDefault();
  }, { signal });

  book.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      if (!e.isPrimary) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as Element | null;
      const startedOnInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));

      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startTime: performance.now(),
        startedOnInteractive,
        dragging: false,
        direction: null,
        activeSheet: null,
        progress: 0,
      };
    },
    { signal },
  );

  book.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;

      if (!dragState.dragging) {
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);
        // Require intentional horizontal drag (> 12px and more horizontal than vertical)
        if (Math.max(absX, absY) < 12) return;
        if (absX < absY * 1.25) {
          dragState = null;
          return;
        }
        // Don't hijack drag starting on buttons/links on desktop
        if (dragState.startedOnInteractive && !isMobile) {
          dragState = null;
          return;
        }

        const dir: 'next' | 'prev' = dx < 0 ? 'next' : 'prev';

        if (isMobile) {
          if ((dir === 'next' && currentFace >= FACE_COUNT - 1) || (dir === 'prev' && currentFace <= 0)) {
            return;
          }
          dragState.dragging = true;
          dragState.direction = dir;
          book.classList.add('is-dragging');
          const curFaceEl = faces[currentFace];
          if (curFaceEl) curFaceEl.classList.add('is-swiping');
        } else {
          if (reducedMotionMq.matches) return;
          if ((dir === 'next' && currentSpread >= MAX_SPREAD) || (dir === 'prev' && currentSpread <= 0)) {
            return;
          }
          const sheetIdx = dir === 'next' ? currentSpread : currentSpread - 1;
          const sheetEl = sheets[sheetIdx];
          if (!sheetEl) return;

          dragState.dragging = true;
          dragState.direction = dir;
          dragState.activeSheet = sheetEl;
          resetTilt(true);
          book.classList.add('is-dragging');
          if (isCoverSheet(sheetIdx)) {
            sheetEl.classList.add('is-dragging');
            sheetEl.style.zIndex = '28';
          } else {
            mountCurveRig(sheetIdx, dir);
          }
        }

        try {
          book.setPointerCapture(e.pointerId);
        } catch {}
      }

      const bookWidth = Math.max(240, book.getBoundingClientRect().width);

      if (isMobile) {
        const clampedDx = dragState.direction === 'next'
          ? Math.max(-bookWidth, Math.min(0, dx))
          : Math.min(bookWidth, Math.max(0, dx));
        dragState.progress = Math.abs(clampedDx) / bookWidth;
        const curFaceEl = faces[currentFace];
        if (curFaceEl) {
          curFaceEl.style.setProperty('--swipe-x', `${clampedDx}px`);
          if (!reducedMotionMq.matches) {
            const step = dragState.direction === 'next' ? 1 : -1;
            const incoming = faces[currentFace + step];
            incoming.classList.add('is-swiping');
            incoming.style.setProperty('--swipe-x', `${clampedDx + step * bookWidth}px`);
          }
        }
      } else if (dragState.activeSheet) {
        const pageW = bookWidth / 2;
        const rawProgress = dragState.direction === 'next' ? -dx / pageW : dx / pageW;
        const p = Math.max(0, Math.min(1, rawProgress));
        dragState.progress = p;
        const curveP = dragState.direction === 'next' ? p : 1 - p;
        if (curveRig) {
          renderCurveRig(curveP);
        } else {
          // Rigid hardcover drag
          const angle = -180 * curveP;
          dragState.activeSheet.style.setProperty('--drag-angle', `${angle.toFixed(2)}deg`);
          dragState.activeSheet.style.setProperty(
            '--fold-opacity',
            (Math.sin(Math.PI * curveP) * 0.24).toFixed(3),
          );
        }
      }
    },
    { signal },
  );

  const handlePointerEnd = (e: PointerEvent) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const state = dragState;
    const dx = e.clientX - state.startX;
    const dt = Math.max(1, performance.now() - state.startTime);
    const velocity = Math.abs(dx) / dt; // px/ms

    if (state.dragging) {
      const sameDirection = state.direction === 'next' ? dx < 0 : dx > 0;
      const shouldCommit = sameDirection && (state.progress > 0.22 || (state.progress > 0.08 && velocity > 0.45));
      const dir = state.direction;
      const curP = curveRig?.progress ?? (dir === 'next' ? state.progress : 1 - state.progress);
      const sheetIdx = curveRig?.sheetIdx ?? (dir === 'next' ? currentSpread : currentSpread - 1);
      resetDrag();
      if (shouldCommit && dir === 'next') {
        if (isMobile) next();
        else goToSpread(currentSpread + 1, { fromDragP: curP });
      } else if (shouldCommit && dir === 'prev') {
        if (isMobile) prev();
        else goToSpread(currentSpread - 1, { fromDragP: curP });
      } else if (!isMobile && curveRig && dir) {
        // Spring curved sheet back flat to origin
        const restP = dir === 'next' ? 0 : 1;
        animateCurveFlip(
          sheetIdx,
          dir,
          curP,
          restP,
          () => {
            const sheetEl = sheets[sheetIdx];
            if (sheetEl) {
              const flipped = sheetIdx < currentSpread;
              sheetEl.classList.toggle('is-flipped', flipped);
              sheetEl.style.zIndex = String(flipped ? sheetIdx + 1 : SHEET_COUNT - sheetIdx);
            }
          },
          340,
        );
      } else if (!isMobile) {
        destroyCurveRig(true);
        // Smoothly release rigid hardcover drag back to resting state
        const sheetEl = sheets[sheetIdx];
        if (sheetEl) {
          const flipped = sheetIdx < currentSpread;
          sheetEl.classList.remove('is-dragging');
          sheetEl.style.removeProperty('--drag-angle');
          sheetEl.style.removeProperty('--fold-opacity');
          sheetEl.classList.toggle('is-flipped', flipped);
          const settle = window.setTimeout(() => {
            sheetEl.style.zIndex = String(flipped ? sheetIdx + 1 : SHEET_COUNT - sheetIdx);
          }, 500);
          flipTimers.push(settle);
        }
      } else {
        applyMobileFacePositions(false);
      }
      return;
    }

    // Simple click (no drag) on non-interactive book surface
    const target = e.target as Element | null;
    dragState = null;

    if (state.startedOnInteractive || target?.closest(INTERACTIVE_SELECTOR)) return;
    if (Math.abs(dx) > 10) return;

    // Clicking front cover opens passport
    if (!isMobile && currentSpread === 0) {
      goToSpread(1);
      return;
    }
    // Clicking back cover returns one spread back
    if (!isMobile && currentSpread === MAX_SPREAD) {
      prev();
      return;
    }
    // Clicking outer 18% left/right edge zone on open desktop spread turns pages
    if (!isMobile && currentSpread > 0 && currentSpread < MAX_SPREAD) {
      const rect = book.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.16) prev();
      else if (relX > 0.84) next();
    }
  };

  book.addEventListener('pointerup', handlePointerEnd, { signal });
  book.addEventListener('pointercancel', (event) => {
    if (event.pointerId !== dragState?.pointerId) return;
    const sheet = dragState.activeSheet;
    resetDrag();
    if (sheet) applyDesktopSheetTransforms(currentSpread, currentSpread, true);
  }, { signal });

  /* ── Delegated UI Controls (Topbar, Pager, IndexFlap, Sound, Mobile Drawer) ── */
  const drawerToggle = desk.querySelector<HTMLButtonElement>('[data-pp-drawer-toggle]');
  const closeMobileDrawer = () => {
    if (mobileDrawer?.open) mobileDrawer.close();
  };
  mobileDrawer?.addEventListener('close', () => {
    drawerToggle?.setAttribute('aria-expanded', 'false');
    if (isMobile) drawerToggle?.focus({ preventScroll: true });
  }, { signal });

  const toggleMobileDrawer = () => {
    if (!mobileDrawer || !isMobile) return;
    if (mobileDrawer.open) return closeMobileDrawer();
    mobileDrawer.showModal();
    drawerToggle?.setAttribute('aria-expanded', 'true');
    mobileDrawer.querySelector<HTMLElement>('[data-pp-drawer-close]')?.focus();
  };

  desk.addEventListener(
    'click',
    (e) => {
      const target = e.target as Element | null;
      if (!target) return;

      if (target.closest('[data-pp-prev]')) {
        prev();
        return;
      }
      if (target.closest('[data-pp-next]')) {
        next();
        return;
      }
      const gotoBtn = target.closest<HTMLElement>('[data-pp-goto]');
      if (gotoBtn) {
        const dest = gotoBtn.dataset.ppGoto ?? '0';
        goToSpread(dest);
        closeMobileDrawer();
        indexFlap?.classList.remove('is-pinned');
        return;
      }
      if (target.closest('[data-pp-sound-toggle]')) {
        sfx.toggle();
        return;
      }
      if (target.closest('[data-pp-drawer-toggle]')) {
        toggleMobileDrawer();
        return;
      }
      if (target.closest('[data-pp-drawer-close]') || target === mobileDrawer) {
        closeMobileDrawer();
        return;
      }
      if (target.closest('[data-pp-flap-toggle]')) {
        indexFlap?.classList.toggle('is-pinned');
        return;
      }
      if (target.closest('[data-passport-entry="true"]:not(.is-entry-stamping)')) {
        sfx.play('stamp');
        return;
      }
    },
    { signal },
  );

  // Subtle paper rustle when hovering index items (only when Sound ON)
  indexFlap?.addEventListener(
    'pointerenter',
    (e) => {
      if ((e.target as Element | null)?.closest('.pp-flap-item')) {
        sfx.play('hover');
      }
    },
    { capture: true, signal },
  );

  // Allow any spread/primitive to trigger SFX via CustomEvent('pp:sfx', { detail: { type } })
  window.addEventListener(
    'pp:sfx',
    ((e: CustomEvent<{ type?: PassportSfxEvent }>) => {
      const type = e.detail?.type;
      if (type) sfx.play(type);
    }) as EventListener,
    { signal },
  );

  /* ── Keyboard Navigation ── */
  window.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      // Do not intercept if any modal dialog (CaseStudyReaders / Lightbox) is open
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

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.key === 'Escape') {
        closeMobileDrawer();
        indexFlap?.classList.remove('is-pinned');
      }
    },
    { signal },
  );

  /* ── Deep-Link Hash Sync ── */
  window.addEventListener(
    'hashchange',
    () => {
      const target = parseHashSpread();
      if (target !== null && target !== currentSpread) {
        goToSpread(target);
      }
    },
    { signal },
  );

  /* ── Case Study Integration (`cs:closed`) ── */
  window.addEventListener(
    'cs:closed',
    ((e: CustomEvent<{ slug?: string }>) => {
      const slug = e.detail?.slug;
      if (!slug) return;
      markSlugVisited(slug, visitedSlugs);
      const targetSpread = PROJECT_TO_SPREAD[slug];
      if (typeof targetSpread === 'number') {
        updateHash(targetSpread, slug);
        if (isMobile) {
          // On mobile, jump to the spread's first face (or specific face if 3rd/4th card)
          const rightSideSlugs = new Set(['thumbnails-posters', 'visual-content', 'sybil-husky']);
          const face = rightSideSlugs.has(slug) ? targetSpread * 2 : targetSpread * 2 - 1;
          goToFace(face, { instant: true, silent: true });
        } else if (currentSpread !== targetSpread) {
          goToSpread(targetSpread, { instant: true, silent: true });
        }
      }
      const trigger = book.querySelector<HTMLElement>(`.pp-face.is-visible [data-open-case="${CSS.escape(slug)}"]`);
      trigger?.focus({ preventScroll: true });
    }) as EventListener,
    { signal },
  );

  /* ── Language Change Observer (keeps pager title synced with LangToggle) ── */
  const langObserver = new MutationObserver(() => {
    syncA11yAndUi(false);
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });

  /* ── Media Queries & Visibility Listeners ── */
  const onMobileChange = () => {
    const nextMobile = mobileMq.matches;
    if (nextMobile === isMobile) return;
    closeMobileDrawer();
    resetDrag();
    destroyCurveRig(true);
    resetTilt(true);
    isMobile = nextMobile;
    if (isMobile) {
      currentFace = spreadToFirstFace(currentSpread);
      applyMobileFacePositions(true);
    } else {
      currentSpread = faceToSpread(currentFace);
      applyDesktopSheetTransforms(currentSpread, currentSpread, true);
    }
    syncA11yAndUi(false);
  };

  mobileMq.addEventListener('change', onMobileChange, { signal });
  reducedMotionMq.addEventListener('change', syncReducedMotion, { signal });
  document.addEventListener('visibilitychange', syncVisibility, { signal });

  /* ── Initial Render ── */
  syncReducedMotion();
  syncVisibility();

  const initialSpread = parseHashSpread() ?? 0;
  currentSpread = initialSpread;
  currentFace = spreadToFirstFace(initialSpread);

  if (isMobile) {
    applyMobileFacePositions(true);
  } else {
    applyDesktopSheetTransforms(initialSpread, initialSpread, true);
  }
  syncA11yAndUi(false);

  const controller: PassportEngineController = {
    goToSpread,
    goToFace,
    next,
    prev,
    getSpread: () => currentSpread,
    getFace: () => currentFace,
    isMobile: () => isMobile,
    sfx,
    destroy() {
      clearFlipTimers();
      destroyCurveRig();
      resetTilt(true);
      closeMobileDrawer();
      abortController.abort();
      langObserver.disconnect();
      if (window.__passportEngine === controller) {
        delete window.__passportEngine;
      }
      delete window.__passportSetFlipProgress;
    },
  };

  window.__passportGoTo = (spreadIdOrIndex: string | number) => controller.goToSpread(spreadIdOrIndex);
  window.__passportEngine = controller;
  window.__passportSetFlipProgress = (
    fromSpread: number,
    toSpread: number,
    progress: number | null,
  ) => {
    if (progress === null) {
      destroyCurveRig();
      applyDesktopSheetTransforms(currentSpread, currentSpread, true);
      return;
    }
    if (isMobile) return;
    const fromIdx = resolveSpreadIndex(fromSpread);
    const toIdx = resolveSpreadIndex(toSpread);
    if (fromIdx === toIdx) return;
    const forward = toIdx > fromIdx;
    const turningIdx = forward ? fromIdx : toIdx;
    currentSpread = fromIdx;
    currentFace = spreadToFirstFace(fromIdx);
    applyDesktopSheetTransforms(fromIdx, fromIdx, true);
    syncA11yAndUi(false);
    // Show open book position if flipping away from cover
    if (fromIdx === 0 || toIdx === 0 || fromIdx === MAX_SPREAD || toIdx === MAX_SPREAD) {
      book.dataset.bookState = 'open';
    }
    mountCurveRig(turningIdx, forward ? 'next' : 'prev');
    renderCurveRig(forward ? progress : 1 - progress);
  };

  return controller;
}
