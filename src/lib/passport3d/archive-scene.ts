import * as T from 'three/webgpu';
import { backgrounds, backgroundId, defaultBackground, isSolid } from '../../data/archive-backgrounds.ts';
import { formats } from '../../data/book-format';
import { archiveNavigation as nav, archiveWorks, tabSpread } from '../../data/book-design';
import { contact } from '../../data/site';
import { createStudioEnvironment, demandClock } from './PassportScene3D';
import type { Passport3dCallbacks, Passport3dController } from './PassportScene3D';
import type { PassportSfxApi } from '../passport-sfx';
import { ink, nameplate, reds, indexY, indexStep, workY } from './archive-print';
import { mountInserts } from './archive-inserts';
import { createArchiveBend } from './archive-bend';
import { createArchiveStudio } from './archive-studio';
import { DOTTED_T, HASH_PREFIX } from './passport-state';

import { createBookMotion, MIN_FRAME_INTERVAL_MS } from './book-motion';
import { archiveThickness, createPaperSheet, attachSheetTab, sheetPose } from './book-paper';
import { measureBook } from './book-size';
import { binding, outline, tabEdge, faceGeometry, bindSheet, makeHardware } from './archive-hardware';
const { width: w, height: h } = formats.a5;

const last = nav.length - 1;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
function numberTexture(n: number, reverse = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const ctx = c.getContext('2d')!;
  ctx.scale(4, 4);
  ctx.fillStyle = reds[n - 1];
  ctx.fillRect(0, 0, 128, 192);
  const edge = ctx.createLinearGradient(0, 0, 0, 192);
  edge.addColorStop(0, '#ffffff6e');
  edge.addColorStop(0.025, '#ffffff10');
  edge.addColorStop(0.83, '#23050800');
  edge.addColorStop(1, '#2c060a33');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 128, 192);
  ctx.fillStyle = n > 3 ? 'white' : '#251611';
  ctx.font = '700 48px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  // Center digits in the exposed tab strip beyond the 2.75 mm cover overhang on both sides.
  ctx.fillText(String(n).padStart(2, '0'), reverse ? 52 : 76, 111);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// The boards keep their cut-out geometry. The flexible sheets use the same
// punched outline as a mask, leaving the Passport deformation grid intact.
function punchedPaper(back: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 888;
  canvas.height = 1260;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(canvas.width / w, canvas.height / h);
  if (back) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, [0, 0.035, 0.035, 0]);
  ctx.fill();
  ctx.fillStyle = 'black';
  for (const y of binding.stations) {
    ctx.beginPath();
    ctx.arc(binding.paperX, h / 2 - y, binding.bore, 0, 2 * Math.PI);
    ctx.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 8;
  return map;
}

export async function mountArchive(
  host: HTMLElement,
  callbacks: Passport3dCallbacks,
  sfx: PassportSfxApi,
  bendControls: HTMLElement,
  backgroundControls: HTMLElement,
): Promise<Passport3dController> {
  let renderer = new T.WebGPURenderer({ antialias: true, alpha: true });
  try {
    await renderer.init();
  } catch {
    renderer = new T.WebGPURenderer({ antialias: true, alpha: true, forceWebGL: true });
    await renderer.init();
  }

  const setClockActive = demandClock(renderer);
  setClockActive?.(false);
  const scene = new T.Scene();
  const size = measureBook(formats.a5, last - 2);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
  host.replaceChildren(canvas);

  const scaleGroup = new T.Group();
  const bookGroup = new T.Group();
  const book = new T.Group();
  // Convert the binder's XY hardware and boards to Passport's XZ desk once.
  book.rotation.x = -Math.PI / 2;
  book.position.y = size.spineThickness / 2;
  bookGroup.add(book);
  scene.add(scaleGroup);
  const studio = createArchiveStudio(scene, renderer, size);
  const envRT = createStudioEnvironment(renderer);
  const envMap = envRT?.texture ?? null;
  const hardware = makeHardware(book, size, envMap, DOTTED_T);
  const label = new T.CanvasTexture(nameplate());
  label.colorSpace = T.SRGBColorSpace;
  label.anisotropy = 8;
  const add = (parent: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => {
    const obj = new T.Mesh(g, m);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let disposed = false,
    raf = 0,
    th = document.documentElement.dataset.lang === 'th';

  let hover = 0,
    lastFrame = 0;
  const hitTargets: T.Mesh[] = [hardware.fob];
  const prints = new Map<number, ReturnType<typeof ink>>();
  const faces = new Map<number, T.MeshStandardMaterial>();
  const tabMaps = new Set<T.Texture>();

  function invalidate() {
    if (disposed || raf || document.hidden || document.querySelector('dialog[open]')) return;
    setClockActive?.(true);
    raf = requestAnimationFrame(draw);
  }
  function texture(page: number) {
    const mat = faces.get(page)!;
    if (mat.map) return;
    const print = ink(page, th, studio.paper.image as HTMLCanvasElement, () => {
      if (mat.map) mat.map.needsUpdate = true;
      if (print.finish && mat.roughnessMap) mat.roughnessMap.needsUpdate = true;
      invalidate();
    });
    prints.set(page, print);
    const t = new T.CanvasTexture(print.canvas);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    mat.map = t;
    if (print.finish) {
      const coat = new T.CanvasTexture(print.finish);
      coat.anisotropy = 8;
      mat.roughnessMap = mat.bumpMap = coat;
    }
    mat.needsUpdate = true;
  }
  function drop(page: number) {
    const mat = faces.get(page)!;
    const print = prints.get(page);
    if (print?.finish) {
      mat.roughnessMap?.dispose();
      mat.roughnessMap = null;
      mat.bumpMap = studio.paper;
    }
    print?.dispose();
    prints.delete(page);
    mat.map?.dispose();
    mat.map = null;
    mat.needsUpdate = true;
  }

  function board(i: number) {
    const pivot = new T.Group(),
      body = new T.Group();
    book.add(pivot);
    pivot.add(body);
    const surfaceFor = hardware.board(body, i === 0, i === 0 ? label : null);
    let outside!: T.Mesh;
    for (const sign of [1, -1]) {
      const page = i * 2 + (sign === 1 ? 1 : 2);
      const outer = page === 1 || page === last * 2;
      const mat = outer
        ? new T.MeshPhysicalMaterial({
            metalness: 0.8,
            anisotropy: 0.67,
            anisotropyRotation: Math.PI / 2,
            bumpMap: studio.metal,
            bumpScale: 0.006,
            roughnessMap: studio.metal,
            roughness: 0.79,
            envMap,
            envMapIntensity: 1.34,
          })
        : new T.MeshPhysicalMaterial({
            roughness: 0.9,
            bumpMap: studio.paper,
            bumpScale: 0.0022,
            specularIntensity: 0.18,
            envMap,
            envMapIntensity: 0.1,
          });
      if (sign < 0) mat.side = T.BackSide;
      const face = add(body, surfaceFor(sign < 0), mat, 0, 0, (sign * binding.depth) / 2);
      if (outer) outside = face;
      face.userData.page = page;
      faces.set(page, mat);
      hitTargets.push(face);
    }
    return { pivot, outside };
  }
  const frontBoard = board(0),
    backBoard = board(last - 1);

  const removeInserts = mountInserts(backBoard.pivot, size, studio.paper);
  const rightMask = punchedPaper(false),
    leftMask = punchedPaper(true);
  const tabs: { tab: number; extension: number; place: ReturnType<typeof attachSheetTab> }[] = [];
  const stock = new T.MeshStandardMaterial({
    color: 0xe2dcd0,
    vertexColors: true,
    emissive: 0x2a271e,
    side: T.DoubleSide,
    roughness: 0.98,
  });
  const bindings: ReturnType<typeof bindSheet>[] = [];
  const paperSheets = Array.from({ length: last - 2 }, (_, idx) => {
    const i = idx + 1;
    const material = (alphaMap: T.Texture) =>
      new T.MeshPhysicalMaterial({
        alphaMap,
        alphaTest: 0.5,
        roughness: 0.9,
        bumpMap: studio.paper,
        bumpScale: 0.0022,
        envMap,
        envMapIntensity: 0.1,
        specularIntensity: 0.18,
        metalness: 0,
      });
    const front = material(rightMask),
      back = material(leftMask);
    const sheet = createPaperSheet(size, i, front, back, 'archive');
    bookGroup.add(sheet.group);
    bindings.push(bindSheet(sheet, size, stock));
    const face = i * 2 + 1;
    sheet.frontMesh.userData.page = face;
    sheet.backMesh.userData.page = face + 1;
    faces.set(face, front);
    faces.set(face + 1, back);
    hitTargets.push(sheet.frontMesh, sheet.backMesh);
    const tab = i - 1;
    if (tab >= 1 && tab <= archiveWorks.length) {
      const tag = new T.Group();
      tabs.push({
        tab,
        extension: 0,
        place: attachSheetTab(sheet, tag, 0.5 - (1.68 - (tab - 1) * 0.56) / h),
      });
      const frontMap = numberTexture(tab, false);
      const backMap = numberTexture(tab, true);
      tabMaps.add(frontMap);
      tabMaps.add(backMap);
      // The attachment is on the printed face. Straddle the stock so
      // the folded tab overlaps both faces by the same amount.
      const mid = -archiveThickness(size) / 2;
      add(
        tag,
        tabEdge(),
        new T.MeshStandardMaterial({
          color: new T.Color(reds[tab - 1]).multiplyScalar(0.63),
          roughness: 0.48,
        }),
        0,
        0,
        mid,
      );
      for (const side of [1, -1]) {
        const m = add(
          tag,
          faceGeometry(outline(0.33, 0.5, 0.035), 0.33, 0.5),
          new T.MeshStandardMaterial({
            map: side > 0 ? frontMap : backMap,
            roughness: 0.56,
            envMap,
            envMapIntensity: 0.35,
          }),
          0,
          0,
          mid + side * 0.006,
        );
        if (side < 0) {
          m.rotation.y = Math.PI;
          m.position.x = 0.33;
        }
        m.userData.tab = tab;
        hitTargets.push(m);
      }
    }

    return sheet;
  });

  bookGroup.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.material.shadowSide = T.DoubleSide;
    }
  });
  const motion = createBookMotion({
    canvas,
    size,
    scaleGroup,
    bookGroup,
    paperSheets,
    frontBoardMesh: frontBoard.outside,
    backBoardMesh: backBoard.outside,
    invalidate,
    clearHover,
    sfx,
    extraWidth: 0.4,
    gutter: binding.gutter,
    onHover(e) {
      const item = hit(e),
        id = item?.tab ?? 0;
      if (id !== hover) {
        hover = id;
        callbacks.onHoverChange?.(id ? archiveWorks[id - 1][1] : null);
        invalidate();
      }
      canvas.style.cursor = item ? 'pointer' : 'grab';
      return !!(id || item?.charm || item?.slug || item?.link || item?.email);
    },
    onClick(e) {
      const item = hit(e);
      if (!item) return false;
      if (item.charm) {
        if (!reduced.matches) {
          hardware.flick(motion.spread === last ? -1 : 1);
          invalidate();
        }
      } else if (item.slug) callbacks.onOpenProject?.(item.slug);
      else if (item.link) window.open(item.link, '_blank', 'noopener,noreferrer');
      else if (item.email) void copy();
      else if (item.go !== undefined) motion.goToSpread(item.go);
      return true;
    },
    onSpread(target) {
      updateHash(target);
      callbacks.onSpreadChange?.(target, nav[target]);
    },
  });
  const { camera: cam, goToSpread } = motion;
  function resize() {
    const W = host.clientWidth,
      H = host.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    motion.updateCameraFit(W, H);
    studio.resize(cam.aspect);
    // Centre the full silhouette including the printing slips at 110%.
    cam.zoom = 0.954;
    cam.setViewOffset(W, H, 0, H * 0.024, W, H);
    invalidate();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  let gpuBend = false;
  let shader: ReturnType<typeof createArchiveBend> | undefined;
  const bendButtons = bendControls.querySelectorAll<HTMLButtonElement>('[data-bend]');
  function setBend(gpu: boolean) {
    if (gpu) shader ??= createArchiveBend(size, paperSheets);
    shader?.enable(gpu);
    gpuBend = gpu;
    for (const button of bendButtons) {
      const active = (button.dataset.bend === 'gpu') === gpuBend;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('is-active', active);
    }
    const url = new URL(location.href);
    if (gpuBend) url.searchParams.set('bend', 'gpu');
    else url.searchParams.delete('bend');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    invalidate();
  }

  function draw(now: number) {
    raf = 0;
    if (disposed || document.hidden || document.querySelector('dialog[open]')) {
      setClockActive?.(false);
      lastFrame = 0;
      return;
    }
    if (lastFrame && now - lastFrame < MIN_FRAME_INTERVAL_MS) {
      raf = requestAnimationFrame(draw);
      return;
    }
    const dt = lastFrame ? clamp((now - lastFrame) / 1000, 0.001, 0.05) : 1 / 60;
    lastFrame = now;
    const pose = motion.step(now, dt);
    const opened = pose.frontCoverP;
    frontBoard.pivot.rotation.y = -Math.PI * opened;
    backBoard.pivot.rotation.y = -Math.PI * pose.backCoverP;
    // Light only reaches the endpapers once the boards lift. Leave the
    // cut paper edges lit when inspecting the closed binding from the side.
    const lightInside = T.MathUtils.smoothstep(pose.openOnly, 0, 0.11);
    for (const page of [2, 3, last * 2 - 2, last * 2 - 1]) {
      faces.get(page)!.color.setScalar(0.085 + lightInside * 0.915);
    }
    const pageLift = paperSheets.reduce(
      (peak, sheet) => Math.max(peak, Math.sin(Math.PI * sheetPose(sheet).progress)),
      0,
    );
    studio.update(pose, pageLift);
    const swinging = hardware.placeCharm(
      opened,
      pose.backCoverP,
      dt,
      reduced.matches,
      pose.lift + pose.hover * 0.42,
    );
    for (const update of bindings) update();

    // Paint exposed faces from the live turn, even if a drag has not
    // committed to a new spread yet. Both boards are visible on inspection.
    texture(1);
    texture(2);
    texture(last * 2 - 1);
    texture(last * 2);
    for (let n = pose.firstSpread * 2; n <= pose.lastSpread * 2 + 1; n++) texture(n);
    let moving = pose.needsMoreFrames || swinging;
    for (const t of tabs) {
      const goal = t.tab === hover ? 0.075 : 0;
      const delta = goal - t.extension;
      if (reduced.matches || Math.abs(delta) < 0.001) t.extension = goal;
      else {
        t.extension += delta * (1 - Math.exp(-26 * dt));
        moving = true;
      }
      t.place(t.extension - 0.02);
    }
    if (!moving && !motion.dragging) {
      for (const page of prints.keys()) {
        if (page > 2 && page < last * 2 - 1 && Math.abs(page - (motion.spread * 2 + 0.5)) > 3.5) drop(page);
      }
    }
    if (gpuBend) shader?.update(pose.openOnly);
    renderer.render(scene, cam);

    if (moving) invalidate();
    else {
      lastFrame = 0;
      setClockActive?.(false);
    }
  }
  function clearHover() {
    hover = 0;
    callbacks.onHoverChange?.(null);
    canvas.style.cursor = 'grab';
    invalidate();
  }

  function updateHash(target: number, closedSlug?: string) {
    const url = new URL(location.href);
    const closeFallback = closedSlug && (url.hash === '#work' || url.hash === '#' + closedSlug);
    if (closeFallback || !url.hash || url.hash.startsWith(HASH_PREFIX)) {
      url.hash = target ? HASH_PREFIX + nav[target].id : '';
      history.replaceState(history.state, '', url);
    }
  }
  const ray = new T.Raycaster();
  function hit(e: PointerEvent) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
      cam,
    );
    const result = ray.intersectObjects(hitTargets, false)[0];
    if (!result?.uv) return;
    if (result.object.userData.charm) return { charm: true };
    const { tab, page } = result.object.userData,
      x = result.uv.x * 888,
      y = (1 - result.uv.y) * 1260;
    if (tab) return { tab, go: tabSpread(tab) };
    if (page === 5 && x >= 96 && x < 808 && y >= indexY && y < indexY + indexStep * 7) {
      const id = Math.floor((y - indexY) / indexStep) + 1;
      return { tab: id, go: tabSpread(id) };
    }
    if (page === 21 && y > 634 && y < 1100) {
      if (y < 790) return { email: true };
      return {
        link: [contact.linkedin, contact.behance, contact.github][Math.min(2, Math.floor((y - 790) / 103))]
          .href,
      };
    }
    if (page >= 7 && page <= 19 && page % 2 && y >= workY && y < workY + 100 && x > 96 && x < 808)
      return { slug: archiveWorks[(page - 7) / 2][0] };
    return { go: motion.spread + (page % 2 ? 1 : -1) };
  }
  const abort = new AbortController(),
    opt = { signal: abort.signal };
  function describeBend() {
    bendControls.setAttribute('aria-label', th ? 'วิธีคำนวณความโค้งกระดาษ' : 'Page bending');
    bendControls.title = th ? 'กด B เพื่อสลับระหว่างลากกระดาษ' : 'Press B to switch while dragging';
    for (const button of bendButtons) {
      const label = button.dataset.bend === 'gpu' ? 'GPU · TSL' : 'CPU';
      button.title = label + ' — ' + bendControls.title;
    }
  }
  describeBend();
  for (const button of bendButtons) {
    button.addEventListener('click', () => setBend(button.dataset.bend === 'gpu'), opt);
  }
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        (event.code !== 'KeyB' && event.key.toLowerCase() !== 'b') ||
        event.repeat ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        document.querySelector('dialog[open]') ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input,textarea,select,[contenteditable]'))
      )
        return;
      event.preventDefault();
      setBend(!gpuBend);
    },
    opt,
  );
  setBend(new URLSearchParams(location.search).get('bend') === 'gpu');
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email);
      callbacks.onEmailCopied?.();
    } catch {
      callbacks.onEmailCopyFailed?.();
    }
  }

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        motion.cancelGesture();
        cancelAnimationFrame(raf);
        raf = 0;
        lastFrame = 0;
        setClockActive?.(false);
      } else invalidate();
    },
    opt,
  );
  document.addEventListener('close', invalidate, { ...opt, capture: true });
  function readHash() {
    const n = nav.findIndex((entry) => HASH_PREFIX + entry.id === location.hash);
    if (n >= 0 || !location.hash) goToSpread(Math.max(0, n), true);
    else if (!prints.size || location.hash.startsWith(HASH_PREFIX)) goToSpread(0, true);
  }
  window.addEventListener('hashchange', readHash, opt);
  const storageKey = 'pp-a5-background';
  const trigger = backgroundControls.querySelector<HTMLButtonElement>('[data-bg-trigger]')!;
  const panel = backgroundControls.querySelector<HTMLElement>('[popover]')!;
  const choices = panel.querySelectorAll<HTMLButtonElement>('[data-bg]');
  const root = host.parentElement!;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {}
  let bg = backgroundId(new URL(location.href).searchParams.get('bg'), saved);
  let night = document.documentElement.dataset.theme === 'dark';
  function describeBackground() {
    const item = backgrounds.find((option) => option.id === bg);
    const label = th ? 'พื้นหลัง · ' + (item?.th ?? 'ตามธีม') : 'Background · ' + (item?.name ?? 'Auto');
    trigger.title = label;
    trigger.setAttribute('aria-label', label);
    trigger.style.setProperty('--sample', item?.color ?? '');
    for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.bg === bg));
  }
  function theme(dark: boolean) {
    night = dark;
    root.toggleAttribute('data-solid-bg', isSolid(bg));
    studio.theme(dark, bg, invalidate);
    host.style.background =
      backgrounds.find((option) => option.id === bg)?.color ??
      (dark
        ? 'radial-gradient(ellipse at 34% 18%,#39393b,#131315 84%)'
        : 'radial-gradient(ellipse at 34% 18%,#eceae5,#c4c1bc)');
    invalidate();
  }
  // Changing the desk never resets the spread, the inspection pivot or the bending mode.
  for (const button of choices) {
    button.addEventListener(
      'click',
      () => {
        bg = backgroundId(button.dataset.bg ?? null, null);
        const url = new URL(location.href);
        if (bg === defaultBackground) url.searchParams.delete('bg');
        else url.searchParams.set('bg', bg);
        history.replaceState(history.state, '', url);
        try {
          if (bg === defaultBackground) localStorage.removeItem(storageKey);
          else localStorage.setItem(storageKey, bg);
        } catch {}
        describeBackground();
        theme(night);
        panel.hidePopover();
        trigger.focus({ preventScroll: true });
      },
      opt,
    );
  }
  panel.addEventListener(
    'keydown',
    (event) => {
      if (!event.key.startsWith('Arrow')) return;
      event.preventDefault();
      event.stopPropagation();
      const step =
        event.key === 'ArrowDown' ? 2 : event.key === 'ArrowUp' ? -2 : event.key === 'ArrowLeft' ? -1 : 1;
      const index = Array.from(choices).findIndex((button) => button === event.target);
      choices[Math.max(0, Math.min(choices.length - 1, index + step))].focus();
    },
    opt,
  );
  trigger.disabled = false;
  describeBackground();
  theme(night);
  resize();
  readHash();
  if ('fonts' in document) {
    void Promise.allSettled([
      document.fonts.load('700 64px "Space Grotesk"'),
      document.fonts.load('600 40px "Space Grotesk"'),
      document.fonts.load('400 28px "Plus Jakarta Sans"'),
      document.fonts.load('600 28px "Plus Jakarta Sans"'),
      document.fonts.load('400 28px "IBM Plex Sans Thai"'),
      document.fonts.load('600 40px "IBM Plex Sans Thai"'),
      document.fonts.load('700 64px "IBM Plex Sans Thai"'),
      document.fonts.ready,
    ]).then(() => {
      if (disposed) return;
      for (const print of prints.values()) print.redraw();
      invalidate();
    });
  }
  callbacks.onReady?.({
    backendName: (renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend
      ? 'WebGPU'
      : 'WebGL2',
  });
  return {
    goToSpread,
    next: motion.next,
    prev: motion.prev,
    getSpread: () => motion.spread,
    setZoom: motion.setZoom,
    async setDarkMode(dark) {
      theme(dark);
    },
    setLang(lang) {
      th = lang === 'th';
      describeBend();
      describeBackground();
      const pages = [...prints.keys()];
      for (const n of pages) {
        drop(n);
        texture(n);
      }
      callbacks.onSpreadChange?.(motion.spread, nav[motion.spread]);
      invalidate();
    },
    goToProjectSpread(slug) {
      const n = nav.findIndex((entry) => entry.id === slug);

      if (n >= 0) {
        if (n !== motion.spread) goToSpread(n, true);
        updateHash(n, slug);
      }
    },
    triggerProject: (slug) => callbacks.onOpenProject?.(slug),
    triggerCopyEmail: copy,
    setKeyboardFocus(id) {
      hover = archiveWorks.findIndex(([s]) => s === id) + 1;
      invalidate();
    },
    setCover() {},
    markVisited() {},
    clearEntryStamp() {},
    sfx,
    destroy() {
      disposed = true;

      motion.destroy();
      shader?.dispose();
      setClockActive?.(false);
      envRT?.dispose();
      studio.dispose();
      removeInserts();
      label.dispose();
      rightMask.dispose();
      leftMask.dispose();
      abort.abort();
      resizeObserver.disconnect();
      cancelAnimationFrame(raf);
      for (const page of prints.keys()) drop(page);
      tabMaps.forEach((t) => t.dispose());
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      canvas.remove();
      panel.hidePopover?.();
      trigger.disabled = true;
      root.removeAttribute('data-solid-bg');
      host.style.background = '';
      renderer.dispose();
    },
  };
}
