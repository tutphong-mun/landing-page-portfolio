/**
 * Tactile Procedural Web Audio Synthesizer for Designer Passport 3.0
 * Zero-dependency Web Audio API foley inspired by bencho.dev/sounds:
 * - flip:  layered pink/bandpass paper-swish + soft air whoosh
 * - stamp: mechanical rubber-stamp double-thud + paper tap
 * - hover: gentle micro paper rustle
 * - copy:  warm two-note confirmation chime
 *
 * Default state: OFF (persisted in localStorage 'pp-sound').
 * AudioContext is lazily created & unlocked strictly on user gesture.
 */

export type PassportSfxEvent = 'flip' | 'close' | 'stamp' | 'hover' | 'copy';

export interface PassportSfxApi {
  readonly enabled: boolean;
  setEnabled(on: boolean): void;
  toggle(): boolean;
  on(event: PassportSfxEvent, cb: () => void): () => void;
  play(event: PassportSfxEvent): void;
}

const SOUND_STORAGE_KEY = 'pp-sound';
const BASE_URL = (
  (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'
).replace(/\/?$/, '/');

type SampleEvent = 'flip' | 'close';
const SAMPLE_CONFIG: Record<
  SampleEvent,
  { url: string; offset: number; gain: number; rate: number; pitchJitter: number }
> = {
  // page-flip.mp3 has ~469ms leading silence; trim dead air, play 25% faster and 25% softer.
  flip: { url: `${BASE_URL}audio/page-flip.mp3`, offset: 0.41, gain: 0.86, rate: 1.25, pitchJitter: 0.06 },
  // book-close.mp3 peaks sharply at -2.9 dB (~143ms); trim 20ms and balance gain with paper flip.
  close: { url: `${BASE_URL}audio/book-close.mp3`, offset: 0.02, gain: 0.42, rate: 1, pitchJitter: 0.05 },
};

function createPinkNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const out = buffer.getChannelData(0);

  // Paul Kellet pink noise filter
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;

    // Smooth window envelope to prevent clicks
    const env = Math.sin((i / length) * Math.PI);
    out[i] = pink * env;
  }
  return buffer;
}

export function createPassportSfx(): PassportSfxApi {
  let enabled = false;
  try {
    enabled = localStorage.getItem(SOUND_STORAGE_KEY) === 'on';
  } catch {
    enabled = false;
  }

  const listeners: Record<PassportSfxEvent, Set<() => void>> = {
    flip: new Set(),
    close: new Set(),
    stamp: new Set(),
    hover: new Set(),
    copy: new Set(),
  };

  let audioCtx: AudioContext | null = null;
  const rawDownloads: Partial<Record<SampleEvent, Promise<ArrayBuffer | null>>> = {};
  const decodedSamples: Partial<Record<SampleEvent, AudioBuffer>> = {};
  const decodeInFlight: Partial<Record<SampleEvent, Promise<AudioBuffer | null>>> = {};

  const fetchSampleRaw = (event: SampleEvent): Promise<ArrayBuffer | null> => {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    rawDownloads[event] ??= fetch(SAMPLE_CONFIG[event].url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
    return rawDownloads[event]!;
  };

  const decodeSample = (event: SampleEvent, ctx: AudioContext): Promise<AudioBuffer | null> => {
    if (decodedSamples[event]) return Promise.resolve(decodedSamples[event]!);
    decodeInFlight[event] ??= fetchSampleRaw(event)
      .then((raw) => (raw ? ctx.decodeAudioData(raw.slice(0)) : null))
      .then((buf) => {
        if (buf) decodedSamples[event] = buf;
        return buf;
      })
      .catch(() => null);
    return decodeInFlight[event]!;
  };

  const preloadSamples = (ctx?: AudioContext | null) => {
    for (const event of ['flip', 'close'] as const) {
      if (ctx) void decodeSample(event, ctx);
      else void fetchSampleRaw(event);
    }
  };

  if (enabled) preloadSamples(null);

  const ensureAudioCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      try {
        audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    preloadSamples(audioCtx);
    return audioCtx;
  };

  const playSample = (event: SampleEvent): boolean => {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    const buffer = decodedSamples[event];
    if (!buffer) return false;
    try {
      const { offset, gain: level, rate, pitchJitter } = SAMPLE_CONFIG[event];
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = rate * (1 + (Math.random() - 0.5) * pitchJitter);

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      // Short 6ms fade-in avoids any click when starting mid-file past leading silence.
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.006);

      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, Math.min(offset, Math.max(0, buffer.duration - 0.05)));
      return true;
    } catch {
      return false;
    }
  };

  const playSynth = (event: PassportSfxEvent) => {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      if (event === 'flip') {
        // Layer 1: Crisp paper swish (sweeping bandpass pink noise)
        const swishDur = 0.21;
        const swishSrc = ctx.createBufferSource();
        swishSrc.buffer = createPinkNoiseBuffer(ctx, swishDur);

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1450, now);
        bp.frequency.exponentialRampToValueAtTime(520, now + swishDur);
        bp.Q.value = 1.1;

        const swishGain = ctx.createGain();
        swishGain.gain.setValueAtTime(0.0001, now);
        swishGain.gain.linearRampToValueAtTime(0.32, now + 0.035);
        swishGain.gain.exponentialRampToValueAtTime(0.0001, now + swishDur);

        swishSrc.connect(bp);
        bp.connect(swishGain);
        swishGain.connect(ctx.destination);
        swishSrc.start(now);

        // Layer 2: Soft low-end page settle whoosh
        const whoosh = ctx.createOscillator();
        const whooshGain = ctx.createGain();
        whoosh.type = 'sine';
        whoosh.frequency.setValueAtTime(175, now + 0.05);
        whoosh.frequency.exponentialRampToValueAtTime(68, now + 0.19);
        whooshGain.gain.setValueAtTime(0.0001, now + 0.05);
        whooshGain.gain.linearRampToValueAtTime(0.055, now + 0.09);
        whooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        whoosh.connect(whooshGain);
        whooshGain.connect(ctx.destination);
        whoosh.start(now + 0.05);
        whoosh.stop(now + 0.21);
      } else if (event === 'close') {
        // Fallback low hardcover close thud when sample is still loading
        const thud = ctx.createOscillator();
        const g = ctx.createGain();
        thud.type = 'triangle';
        thud.frequency.setValueAtTime(140, now);
        thud.frequency.exponentialRampToValueAtTime(42, now + 0.095);
        g.gain.setValueAtTime(0.28, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        thud.connect(g);
        g.connect(ctx.destination);
        thud.start(now);
        thud.stop(now + 0.12);
      } else if (event === 'stamp') {
        // Mechanical rubber-stamp double-thud: pad contact + desk settle
        const thud1 = ctx.createOscillator();
        const g1 = ctx.createGain();
        thud1.type = 'triangle';
        thud1.frequency.setValueAtTime(185, now);
        thud1.frequency.exponentialRampToValueAtTime(54, now + 0.065);
        g1.gain.setValueAtTime(0.24, now);
        g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        thud1.connect(g1);
        g1.connect(ctx.destination);
        thud1.start(now);
        thud1.stop(now + 0.08);

        const thud2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        thud2.type = 'sine';
        thud2.frequency.setValueAtTime(118, now + 0.026);
        thud2.frequency.exponentialRampToValueAtTime(42, now + 0.115);
        g2.gain.setValueAtTime(0.0001, now + 0.026);
        g2.gain.linearRampToValueAtTime(0.2, now + 0.036);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);
        thud2.connect(g2);
        g2.connect(ctx.destination);
        thud2.start(now + 0.026);
        thud2.stop(now + 0.13);

        // Crisp paper tap transient
        const tapSrc = ctx.createBufferSource();
        tapSrc.buffer = createPinkNoiseBuffer(ctx, 0.032);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1800;
        const tapGain = ctx.createGain();
        tapGain.gain.setValueAtTime(0.14, now);
        tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        tapSrc.connect(hp);
        hp.connect(tapGain);
        tapGain.connect(ctx.destination);
        tapSrc.start(now);
      } else if (event === 'hover') {
        // Whisper-quiet paper rustle
        const dur = 0.042;
        const src = ctx.createBufferSource();
        src.buffer = createPinkNoiseBuffer(ctx, dur);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2100;
        bp.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp);
        bp.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
      } else if (event === 'copy') {
        // Subtle editorial two-tone chime (A5 -> E6)
        const notes = [
          { freq: 880, offset: 0, dur: 0.13, peak: 0.09 },
          { freq: 1318.5, offset: 0.065, dur: 0.18, peak: 0.08 },
        ];
        notes.forEach(({ freq, offset, dur, peak }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.linearRampToValueAtTime(peak, now + offset + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + dur + 0.01);
        });
      }
    } catch {
      // Never throw audio errors into UI
    }
  };

  const syncButtons = () => {
    document.querySelectorAll<HTMLButtonElement>('[data-pp-sound-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.dataset.sound = enabled ? 'on' : 'off';
      btn.setAttribute(
        'aria-label',
        enabled ? 'Mute tactile sound effects' : 'Enable tactile sound effects',
      );
      btn.setAttribute('title', enabled ? 'Sound: ON' : 'Sound: OFF');
    });
  };

  const api: PassportSfxApi = {
    get enabled() {
      return enabled;
    },
    setEnabled(on: boolean) {
      enabled = Boolean(on);
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'on' : 'off');
      } catch {}
      if (enabled) ensureAudioCtx();
      syncButtons();
    },
    toggle() {
      api.setEnabled(!enabled);
      if (enabled) api.play('hover');
      return enabled;
    },
    on(event: PassportSfxEvent, cb: () => void) {
      listeners[event].add(cb);
      return () => {
        listeners[event].delete(cb);
      };
    },
    play(event: PassportSfxEvent) {
      if (!enabled) return;
      const cbs = listeners[event];
      if (cbs.size > 0) {
        cbs.forEach((cb) => {
          try {
            cb();
          } catch {}
        });
      } else if ((event === 'flip' || event === 'close') && playSample(event)) {
        return;
      } else {
        playSynth(event);
      }
    },
  };

  syncButtons();
  return api;
}
