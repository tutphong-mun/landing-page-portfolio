import type { PassportSfxApi } from '../passport-sfx';
import { getCoverTheme, HASH_PREFIX, loadCoverColor, loadVisitedSlugs, saveVisitedSlugs } from './passport-state';

export function mountStory(root: HTMLElement, studio: HTMLElement, sfx: PassportSfxApi, workBtn: HTMLButtonElement | null) {
  const events = new AbortController();
  const { signal } = events;
  const reader = root.querySelector<HTMLElement>('[data-reader]')!;
  const faces = [...reader.querySelectorAll<HTMLElement>('[data-face]')];
  const dots = [...root.querySelectorAll('.progress i')];
  const index = root.querySelector<HTMLDialogElement>('dialog')!;
  const chapters = [...index.querySelectorAll<HTMLButtonElement>('[data-story-jump]')];
  const open = root.querySelector<HTMLButtonElement>('[data-story-index]')!;
  const status = root.querySelector<HTMLElement>('[data-page-status]')!;
  const [prev, next] = [...root.querySelectorAll<HTMLButtonElement>('[data-story-step]')];
  const copy = root.querySelector<HTMLButtonElement>('[data-copy-email]');
  const result = root.querySelector<HTMLElement>('[data-copy-result]')!;
  const cards = [...root.querySelectorAll<HTMLButtonElement>('[data-open-case]')];
  const visited = loadVisitedSlugs();
  const isTh = () => document.documentElement.dataset.lang === 'th';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const placeholder = document.createComment('Desktop studio');
  studio.before(placeholder);
  root.querySelector('[data-story-settings]')!.append(studio);
  root.hidden = false;
  let page = -1;
  let copyTimer = 0;
  let moving: Animation | undefined;

  function paintCover(id = loadCoverColor()) {
    const theme = getCoverTheme(id);
    root.style.setProperty('--light', theme.leatherTop);
    root.style.setProperty('--dark', theme.leatherDeep);
  }

  function labels() {
    const th = isTh();
    const face = faces[page];
    const label = th ? face.dataset.th : face.dataset.en;
    face.setAttribute('aria-label', label!);
    status.textContent = String(page + 1).padStart(2, '0') + ' / ' + faces.length + ' · ' + label;
    prev.setAttribute('aria-label', th ? 'หน้าก่อนหน้า' : 'Previous page');
    next.setAttribute('aria-label', th ? 'หน้าถัดไป' : 'Next page');
    index.querySelector('[data-close-index]')!.setAttribute('aria-label', th ? 'ปิดสารบัญ' : 'Close index');
  }

  function syncVisited() {
    for (const card of cards) card.classList.toggle('seen', visited.has(card.dataset.openCase!));
  }

  function show(to: number, turn = true) {
    if (!Number.isInteger(to) || !faces[to] || (turn && blocked())) return;
    const from = page;
    const face = faces[to];
    if (from !== to) {
      moving?.cancel();
      const moveFocus = faces[from]?.contains(document.activeElement);
      const leavingPager = (document.activeElement === prev && to === 0) ||
        (document.activeElement === next && to === faces.length - 1);
      if (faces[from]) faces[from].hidden = true;
      page = to;
      face.hidden = false;
      face.scrollTop = 0;
      root.dataset.page = String(page);
      root.dataset.stock = face.dataset.stock;
      workBtn?.classList.toggle('is-active', faces.some(f => f.dataset.section === face.dataset.section && f.querySelector('[data-open-case]')));
      dots.forEach((dot, i) => dot.classList.toggle('read', i <= page));
      chapters[from]?.removeAttribute('aria-current');
      chapters[page].setAttribute('aria-current', 'page');
      prev.disabled = page === 0;
      next.disabled = page === faces.length - 1;
      labels();
      if (moveFocus) face.focus({ preventScroll: true });
      if (leavingPager) {
        open.focus({ preventScroll: true });
      }
      if (turn && from >= 0) {
        sfx.play('flip');
        if (!reduced.matches) {
          moving = face.animate([
            { transform: 'translateX(' + (page > from ? 16 : -16) + '%)', opacity: .36 },
            { transform: 'translateX(0)', opacity: 1 },
          ], { duration: 260, easing: 'ease-out' });
        }
      }
    }
    // Existing share links identify a spread. Keep its exact side on reload and Back.
    if (/^#(project|read)-/.test(location.hash)) return;
    if (location.hash && !location.hash.startsWith(HASH_PREFIX) && location.hash !== '#work' && from < 0) return;
    const hash = to ? HASH_PREFIX + face.dataset.section : '';
    const url = location.pathname + location.search + hash;
    history.replaceState({ ...history.state, passportPage: to }, '', url);
    root.querySelector<HTMLAnchorElement>('[data-compare]')!.href = '/passport' + hash;
  }

  function fromUrl() {
    if (location.hash && !location.hash.startsWith(HASH_PREFIX)) return;
    const section = location.hash.slice(HASH_PREFIX.length).toLowerCase() || 'cover';
    const saved: number = history.state?.passportPage;
    const first = faces.findIndex(face => face.dataset.section === section);
    if (first >= 0) show(faces[saved]?.dataset.section === section ? saved : first, false);
  }

  function returnFromProject(slug: string) {
    const card = cards.find(el => el.dataset.openCase === slug);
    if (!card) return;
    visited.add(slug);
    saveVisitedSlugs(visited);
    syncVisited();
    show(Number(card.closest<HTMLElement>('[data-face]')!.dataset.face), false);
    sfx.play('stamp');
    const restore = () => {
      if (signal.aborted || document.querySelector('dialog[open]')) return;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    };
    const closing = document.querySelector('dialog[data-case-dialog][open].is-closing');
    if (closing) closing.addEventListener('close', restore, { once: true, signal });
    else restore();
  }

  function blocked() {
    return !!document.querySelector('dialog[open], .is-entry-stamping');
  }

  open.addEventListener('click', () => {
    if (blocked()) return;
    index.showModal();
    index.scrollTop = 0;
  }, { signal });
  index.addEventListener('close', () => {
    if (!signal.aborted) open.focus({ preventScroll: true });
  }, { signal });
  index.querySelector('[data-close-index]')!.addEventListener('click', () => index.close(), { signal });
  root.querySelectorAll<HTMLButtonElement>('[data-story-jump]').forEach(button => {
    button.addEventListener('click', () => {
      if (index.open) index.close();
      show(Number(button.dataset.storyJump));
    }, { signal });
  });
  prev.addEventListener('click', () => show(page - 1), { signal });
  next.addEventListener('click', () => show(page + 1), { signal });
  window.addEventListener('hashchange', fromUrl, { signal });
  window.addEventListener('popstate', fromUrl, { signal });
  window.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || blocked()) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    show(page + (e.key === 'ArrowRight' ? 1 : -1));
  }, { signal });

  // Let the browser own vertical scrolling and pinch zoom. Once vertical, a
  // gesture cannot turn into a page turn, even if it drifts before release.
  let start: PointerEvent | undefined;
  let dragged = false;
  reader.addEventListener('pointerdown', e => {
    start = e.isPrimary && e.button === 0 && !blocked() ? e : undefined;
    dragged = false;
  }, { signal });
  reader.addEventListener('pointermove', e => {
    if (!start || e.pointerId !== start.pointerId) return;
    const dx = Math.abs(e.clientX - start.clientX);
    const dy = Math.abs(e.clientY - start.clientY);
    if (Math.max(dx, dy) < 10) return;
    if (!dragged && dx < dy * 1.3) {
      dragged = true;
      start = undefined;
      return;
    }
    if (!dragged) reader.setPointerCapture(e.pointerId);
    dragged = true;
  }, { signal });
  reader.addEventListener('pointerup', e => {
    if (!start || e.pointerId !== start.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    start = undefined;
    // A fast flick can reach pointerup before any pointermove was delivered.
    dragged ||= Math.max(Math.abs(dx), Math.abs(dy)) >= 10;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.3)) {
      show(page + (dx < 0 ? 1 : -1));
    }
  }, { signal });
  reader.addEventListener('pointercancel', () => {
    start = undefined;
    dragged = true;
  }, { signal });
  reader.addEventListener('click', e => {
    if ((e.detail && (dragged || moving?.playState === 'running')) || blocked()) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, { capture: true, signal });

  copy?.addEventListener('click', async () => {
    if (copy.hasAttribute('aria-busy')) return;
    copy.setAttribute('aria-busy', 'true');
    window.clearTimeout(copyTimer);
    result.textContent = '';
    try {
      await navigator.clipboard.writeText(root.querySelector('.email a')!.textContent!.trim());
      if (signal.aborted) return;
      sfx.play('copy');
      result.textContent = isTh() ? 'คัดลอกแล้ว ✓' : 'Copied ✓';
    } catch {
      if (signal.aborted) return;
      result.textContent = isTh() ? 'คัดลอกไม่สำเร็จ กดค้างที่อีเมลเพื่อคัดลอก' : 'Copy failed. Press and hold the email address to copy.';
    } finally {
      if (!signal.aborted) copy.removeAttribute('aria-busy');
    }
    copyTimer = window.setTimeout(() => { result.textContent = ''; }, 4000);
  }, { signal });

  paintCover();
  syncVisited();
  fromUrl();
  if (page < 0) show(0, false);
  return {
    labels, paintCover, returnFromProject,
    home: () => show(0),
    work: () => {
      const first = faces.find(face => face.querySelector('[data-open-case]'));
      if (first) show(faces.findIndex(face => face.dataset.section === first.dataset.section));
    },
    destroy() {
      events.abort();
      moving?.cancel();
      if (index.open) index.close();
      placeholder.replaceWith(studio);
      root.hidden = true;
      window.clearTimeout(copyTimer);
      if (result) result.textContent = '';
      copy?.removeAttribute('aria-busy');
      faces[page].hidden = true;
      chapters[page].removeAttribute('aria-current');
    },
  };
}
