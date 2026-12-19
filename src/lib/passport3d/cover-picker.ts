import {
  coverSamples, readPreferences, resolveCover, type CoverSelection,
} from '../../data/cover-samples';
import { loadCoverColor } from './passport-state';

const STORAGE_KEY = 'pp-cover-skins-v1';

// Mounted once per Desktop visit, independently of the Three.js scene. Keep
// the selection in memory even when storage is blocked or the format changes.
export function createCoverPicker(bar: HTMLElement, onSelect: (next: CoverSelection) => void) {
  const trigger = bar.querySelector<HTMLButtonElement>('[popovertarget="cover-picker"]')!;
  const panel = bar.querySelector<HTMLElement>('#cover-picker')!;
  const skins = coverSamples.map(({ id }) => ({
    id, input: panel.querySelector<HTMLInputElement>('[name=skin][value="' + id + '"]')!,
  }));
  const dyes = [...panel.querySelectorAll<HTMLInputElement>('input[name^="color-"]')];
  const groups = [...panel.querySelectorAll<HTMLElement>('[data-palette]')];
  let raw: string | null = null;
  try { raw = localStorage.getItem(STORAGE_KEY); } catch {}
  const prefs = readPreferences(raw, loadCoverColor());
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch {}
  };
  // Seed the Desktop key once, without changing the Story's six leather colours.
  if (!raw) save();
  const proofId = new URLSearchParams(location.search).get('material');
  const proof = coverSamples.find(skin => skin.id === proofId);
  let selection = proof
    ? resolveCover(proof.id, proof.proof)
    : resolveCover(prefs.active, prefs.colors[prefs.active]);

  function sync() {
    const { material, color } = selection;
    const skin = coverSamples.find(s => s.id === material)!;
    trigger.querySelector('[data-name]')!.textContent = skin.name;
    trigger.style.setProperty('--dye', color.swatch);
    trigger.style.setProperty('--print', color.ink);
    for (const group of groups) group.hidden = group.dataset.palette !== material;
    for (const { id, input } of skins) {
      input.checked = id === material;
      const paint = input.checked ? color : resolveCover(id, prefs.colors[id]).color;
      input.parentElement!.style.setProperty('--dye', paint.swatch);
      input.parentElement!.style.setProperty('--print', paint.ink);
    }
    for (const input of dyes) {
      input.checked = input.name === 'color-' + material && input.value === color.id;
    }
    for (const el of bar.querySelectorAll<HTMLElement>('[data-color-name]')) {
      el.textContent = el.dataset.colorName === 'th' ? color.labelTh : color.labelEn;
    }
  }
  sync();

  panel.addEventListener('toggle', () => {
    if (panel.matches(':popover-open')) panel.querySelector<HTMLInputElement>('input[name=skin]:checked')?.focus();
  });
  // Radio changes also cover arrow-key navigation. A click on an already
  // selected proof colour explicitly adopts it without firing a change.
  let frame = 0;
  let preview = proofId !== null;
  function choose(event: Event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const skin = skins.find(s => s.input === input);
    const next = skin
      ? resolveCover(skin.id, skin.id === selection.material ? selection.color.id : prefs.colors[skin.id])
      : resolveCover(selection.material, input.value);
    if (!preview && next.color === selection.color) return;
    if (preview) {
      preview = false;
      const url = new URL(location.href);
      url.searchParams.delete('material');
      history.replaceState(history.state, '', url);
    }
    prefs.active = next.material;
    prefs.colors[next.material] = next.color.id;
    save();
    if (next.color === selection.color) return;
    selection = next;
    sync();
    // Only repaint the final choice when several inputs arrive in one frame.
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      onSelect(selection);
    });
  }
  panel.addEventListener('change', choose);
  panel.addEventListener('click', event => { if (preview) choose(event); });

  return {
    get selection() { return selection; },
    close() { panel.hidePopover?.(); },
  };
}
