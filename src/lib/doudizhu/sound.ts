// 纯 Web Audio API 合成高级清脆扑克音效（零外部音频资源加载延迟）

type SoundKind = 'select' | 'deal' | 'play' | 'combo' | 'bomb' | 'pass' | 'bid' | 'win' | 'lose';

let audioCtx: AudioContext | null = null;
const MUTE_KEY = 'violet-dd-mute';

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'triangle',
  freqEnd?: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playNoiseSnap(ctx: AudioContext, duration: number, volume: number, cutoff = 1800) {
  const now = ctx.currentTime;
  const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(cutoff, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

export function playGameSound(kind: SoundKind) {
  if (isSoundMuted()) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;

    switch (kind) {
      case 'select':
        playTone(ctx, 740, 0, 0.055, 0.045, 'sine', 960);
        break;
      case 'deal':
        playNoiseSnap(ctx, 0.05, 0.06, 2200);
        playTone(ctx, 420, 0, 0.045, 0.03, 'triangle', 520);
        break;
      case 'play':
        playNoiseSnap(ctx, 0.075, 0.11, 1500);
        playTone(ctx, 320, 0, 0.08, 0.07, 'triangle', 170);
        break;
      case 'combo':
        playNoiseSnap(ctx, 0.07, 0.09, 1700);
        playTone(ctx, 523.25, 0, 0.12, 0.06, 'triangle');
        playTone(ctx, 659.25, 0.06, 0.13, 0.065, 'triangle');
        playTone(ctx, 783.99, 0.12, 0.16, 0.075, 'sine');
        break;
      case 'bomb':
        playNoiseSnap(ctx, 0.28, 0.22, 420);
        playTone(ctx, 160, 0, 0.32, 0.16, 'sawtooth', 42);
        playTone(ctx, 880, 0.09, 0.22, 0.07, 'sine', 1320);
        playTone(ctx, 1174, 0.16, 0.24, 0.065, 'sine', 1760);
        break;
      case 'pass':
        playTone(ctx, 340, 0, 0.09, 0.045, 'sine', 240);
        break;
      case 'bid':
        playTone(ctx, 587.33, 0, 0.1, 0.065, 'triangle');
        playTone(ctx, 880, 0.07, 0.14, 0.065, 'sine');
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone(ctx, f, idx * 0.09, 0.26, 0.075, 'triangle');
        });
        break;
      case 'lose':
        [440, 392, 349.23, 293.66].forEach((f, idx) => {
          playTone(ctx, f, idx * 0.11, 0.24, 0.06, 'sine');
        });
        break;
    }
  } catch {
    // Web Audio 被限制时静默降级
  }
}
