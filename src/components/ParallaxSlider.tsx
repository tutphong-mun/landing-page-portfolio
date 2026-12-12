import { useEffect, useRef } from 'react';
import type { SliderProject } from '../data/sliderProjects';
import './ParallaxSlider.css';

interface Props {
  slides: SliderProject[];
  /** Horizontal inner-image parallax intensity */
  parallax?: number;
}

const LERP_BASE = 0.095; // smooth weighted horizontal glide (frame-rate independent)
const WHEEL_SPEED = 1.45;
const MAX_WHEEL_STEP = 320;
const MOUSE_DRAG = 1.65;
const TOUCH_DRAG = 1.35;
const EDGE_RESIST = 0.22; // gentle rubber-band resistance at 01 & 07 boundaries while dragging
const DRAG_THRESHOLD = 5;

interface ImageRoom {
  left: number;
  right: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function ParallaxSlider({ slides, parallax = 0.2 }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const infoRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!root || !viewport || !track || slides.length === 0) return;

    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const totalSlides = slides.length;

    const state = {
      width: 0,
      slideWidth: 640,
      slideHeight: 360,
      gap: 48,
      pitch: 688,
      offset: 0,
      minX: 0, // -(totalSlides - 1) * pitch (Project 07 centered)
      maxX: 0, // 0 (Project 01 centered)
      current: 0,
      target: 0,
      initialized: false,
      dragging: false,
      dragged: false,
      pointerId: -1,
      startX: 0,
      lastX: 0,
      suppressClickUntil: 0,
      lastActiveIdx: -1,
      reduce: reduceMq.matches,
      rooms: [] as ImageRoom[],
      rafId: 0,
      lastFrame: 0,
    };

    const clampBounds = (val: number) => Math.max(state.minX, Math.min(state.maxX, val));

    const layoutImages = () => {
      state.rooms = new Array(totalSlides);

      for (let i = 0; i < totalSlides; i++) {
        const img = imgRefs.current[i];
        const slide = slides[i];
        if (!img || !slide) {
          state.rooms[i] = { left: 0, right: 0 };
          continue;
        }

        const natW = img.naturalWidth || slide.width || 1600;
        const natH = img.naturalHeight || slide.height || 1000;
        const frameRatio = state.slideWidth / Math.max(1, state.slideHeight);
        const imgRatio = natW / Math.max(1, natH);

        // Give each landscape frame clean horizontal overscan so parallax never exposes edges
        const zoom = imgRatio > frameRatio * 1.25 ? 1.14 : 1.24;
        const baseScale = Math.max(state.slideWidth / natW, state.slideHeight / natH);
        const scale = baseScale * zoom;
        const drawW = Math.ceil(natW * scale);
        const drawH = Math.ceil(natH * scale);

        const left = Math.round((state.slideWidth - drawW) * slide.focusX);
        const top = Math.round((state.slideHeight - drawH) * slide.focusY);

        img.style.width = `${drawW}px`;
        img.style.height = `${drawH}px`;
        img.style.left = `${left}px`;
        img.style.top = `${top}px`;

        const roomRight = Math.max(0, -left);
        const roomLeft = Math.max(0, drawW + left - state.slideWidth);
        state.rooms[i] = { left: roomLeft, right: roomRight };
      }
    };

    const emitActive = (idx: number) => {
      if (idx === state.lastActiveIdx) return;
      state.lastActiveIdx = idx;
      window.dispatchEvent(
        new CustomEvent('v2:active-slide', {
          detail: {
            index: idx,
            isStart: idx === 0,
            isEnd: idx === totalSlides - 1,
            slide: slides[idx],
          },
        }),
      );
    };

    const renderFrame = () => {
      const x = state.current + state.offset;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;

      const halfView = state.width / 2;
      const cullDist = halfView + state.slideWidth + 420;
      const fadeSpan = Math.max(1, state.pitch * 0.44);

      for (let i = 0; i < totalSlides; i++) {
        const center = x + i * state.pitch + state.slideWidth / 2;
        const distance = center - halfView;

        // Inner-image parallax
        const img = imgRefs.current[i];
        if (img && Math.abs(distance) <= cullDist) {
          const room = state.rooms[i] ?? { left: 0, right: 0 };
          const drift = state.reduce ? 0 : distance * -parallax;
          const shift = Math.max(-room.left, Math.min(room.right, drift));
          img.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`;
        }

        // Continuous center-only visibility for title, description & CTA
        const info = infoRefs.current[i];
        if (info) {
          const norm = Math.abs(distance) / fadeSpan;
          const opacity = 1 - smoothstep(0.08, 0.94, norm);
          info.style.opacity = opacity < 0.004 ? '0' : opacity > 0.996 ? '1' : opacity.toFixed(3);
          info.style.pointerEvents = opacity > 0.35 ? 'auto' : 'none';
          info.setAttribute('aria-hidden', opacity <= 0.15 ? 'true' : 'false');
        }
      }

      root.dataset.dragging = state.dragging && state.dragged ? 'true' : 'false';

      if (state.pitch > 0) {
        const rawIdx = Math.round(-state.current / state.pitch);
        const clampedIdx = Math.max(0, Math.min(totalSlides - 1, rawIdx));
        emitActive(clampedIdx);
      }
    };

    const measure = () => {
      const vw = viewport.clientWidth;
      if (vw <= 0) return;

      const firstFrame = track.querySelector<HTMLElement>('.ps-frame-link');
      if (!firstFrame) return;
      const rect = firstFrame.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const trackStyle = getComputedStyle(track);
      const gap = parseFloat(trackStyle.columnGap || trackStyle.gap || '48') || 48;

      const prevPitch = state.pitch;

      state.width = vw;
      state.slideWidth = rect.width;
      state.slideHeight = rect.height;
      state.gap = gap;
      state.pitch = rect.width + gap;
      state.offset = vw / 2 - rect.width / 2;
      state.maxX = 0;
      state.minX = -Math.max(0, totalSlides - 1) * state.pitch;

      if (!state.initialized) {
        state.current = 0;
        state.target = 0;
        state.initialized = true;
      } else if (prevPitch > 0 && prevPitch !== state.pitch) {
        const slideProgress = state.target / prevPitch;
        state.target = clampBounds(slideProgress * state.pitch);
        state.current = state.target;
      }

      layoutImages();
      renderFrame();
    };

    const tick = (now: number) => {
      const dt = state.lastFrame ? Math.min(48, now - state.lastFrame) : 16.667;
      state.lastFrame = now;

      const alpha = state.reduce ? 1 : 1 - Math.pow(1 - LERP_BASE, dt / 16.667);
      const diff = state.target - state.current;

      if (Math.abs(diff) < 0.08) {
        state.current = state.target;
      } else {
        state.current += diff * alpha;
      }

      renderFrame();

      if (state.dragging || Math.abs(state.target - state.current) >= 0.08) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        state.rafId = 0;
      }
    };

    const wake = () => {
      if (!state.rafId) {
        state.lastFrame = performance.now();
        state.rafId = requestAnimationFrame(tick);
      }
    };

    const goToIndex = (idx: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
      state.target = clampBounds(-clamped * state.pitch);
      wake();
    };

    const stepBy = (delta: number) => {
      const currentIdx = Math.round(-state.target / Math.max(1, state.pitch));
      goToIndex(currentIdx + delta);
    };

    const isBlocked = () => {
      if (document.querySelector('dialog[open]')) return true;
      if (document.documentElement.classList.contains('v2-about-open')) return true;
      return false;
    };

    // Unconditional wheel capture on the fullscreen stage -> zero macOS vertical rubber-band bounce
    const onWheel = (e: WheelEvent) => {
      if (isBlocked()) return;
      if (e.ctrlKey || e.metaKey) return;
      const el = e.target as Element | null;
      if (el?.closest('[data-v2-about-overlay]')) return;

      e.preventDefault();

      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(rawDelta) < 0.05) return;

      let px = rawDelta;
      if (e.deltaMode === 1) px *= 32;
      else if (e.deltaMode === 2) px *= 300;

      const clampedStep = Math.max(-MAX_WHEEL_STEP, Math.min(MAX_WHEEL_STEP, px * WHEEL_SPEED));
      state.target = clampBounds(state.target - clampedStep);
      wake();
    };

    // Pointer drag with deferred capture so normal clicks always open Case Studies
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || isBlocked()) return;
      state.dragging = true;
      state.dragged = false;
      state.pointerId = e.pointerId;
      state.startX = e.clientX;
      state.lastX = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return;
      const dx = e.clientX - state.lastX;
      if (!state.dragged) {
        if (Math.abs(e.clientX - state.startX) <= DRAG_THRESHOLD) return;
        state.dragged = true;
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch {}
      }
      state.lastX = e.clientX;
      const mult = e.pointerType === 'touch' ? TOUCH_DRAG : MOUSE_DRAG;
      const proposed = state.target + dx * mult;
      if (proposed > state.maxX || proposed < state.minX) {
        state.target += dx * mult * EDGE_RESIST;
      } else {
        state.target = proposed;
      }
      wake();
    };

    const endDrag = (e: PointerEvent) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return;
      const wasDragged = state.dragged;
      state.dragging = false;
      if (wasDragged) {
        state.suppressClickUntil = performance.now() + 140;
        try {
          viewport.releasePointerCapture(e.pointerId);
        } catch {}
        state.target = clampBounds(state.target);
        wake();
      }
      state.pointerId = -1;
    };

    const onClickCapture = (e: MouseEvent) => {
      if (performance.now() < state.suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isBlocked()) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToIndex(totalSlides - 1);
      }
    };

    const onFocusSlide = (e: Event) => {
      const detail = (e as CustomEvent<{ index?: number; slug?: string }>).detail;
      if (!detail) return;
      let idx = typeof detail.index === 'number' ? detail.index : -1;
      if (idx < 0 && detail.slug) {
        idx = slides.findIndex((s) => s.slug === detail.slug);
      }
      if (idx >= 0) goToIndex(idx);
    };

    const onReduceChange = () => {
      state.reduce = reduceMq.matches;
      renderFrame();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', onClickCapture, true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('v2:focus-slide', onFocusSlide);
    reduceMq.addEventListener('change', onReduceChange);

    const ro = new ResizeObserver(() => measure());
    ro.observe(viewport);
    measure();

    const loadedHandlers: Array<{ img: HTMLImageElement; fn: () => void }> = [];
    for (const img of imgRefs.current) {
      if (!img) continue;
      if (!img.complete) {
        const fn = () => {
          layoutImages();
          renderFrame();
        };
        img.addEventListener('load', fn, { once: true });
        loadedHandlers.push({ img, fn });
      }
    }

    return () => {
      if (state.rafId) cancelAnimationFrame(state.rafId);
      ro.disconnect();
      window.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', endDrag);
      viewport.removeEventListener('pointercancel', endDrag);
      viewport.removeEventListener('click', onClickCapture, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('v2:focus-slide', onFocusSlide);
      reduceMq.removeEventListener('change', onReduceChange);
      for (const { img, fn } of loadedHandlers) {
        img.removeEventListener('load', fn);
      }
    };
  }, [slides, parallax]);

  return (
    <div ref={rootRef} className="ps-root" data-parallax-slider="fullscreen" data-dragging="false">
      <div
        ref={viewportRef}
        className="ps-viewport"
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects horizontal gallery"
      >
        <div ref={trackRef} className="ps-track">
          {slides.map((slide, idx) => (
            <article key={slide.slug} className="ps-slide" data-slide-slug={slide.slug}>
              {/* Sharp Feature Image Frame */}
              <a
                href={`#project-${slide.slug}`}
                className="ps-frame-link"
                data-open-case={slide.slug}
                aria-label={`Explore ${slide.title}`}
                draggable={false}
              >
                <img
                  ref={(el) => {
                    imgRefs.current[idx] = el;
                  }}
                  className="ps-img"
                  src={slide.src}
                  srcSet={slide.srcSet || undefined}
                  sizes="(min-width: 1200px) 1280px, 92vw"
                  alt={slide.alt}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </a>

              {/* Minimal Bottom-Left Project Title — visible when centered */}
              <div
                ref={(el) => {
                  infoRefs.current[idx] = el;
                }}
                className="ps-info"
              >
                <h2 className="ps-title">{slide.title}</h2>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
