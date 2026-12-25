// 骏河湾海浪潮声 Web Audio 伴读合成器（纯前端零外部音频，柔和涨落节律）

let waveCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let lfoOsc: OscillatorNode | null = null;
let playing = false;

export function isWavePlaying(): boolean {
  return playing;
}

export function stopWaveSound() {
  if (!playing) return;
  playing = false;
  try {
    if (masterGain && waveCtx) {
      const now = waveCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
  } catch {
    // ignore
  }
}

export function toggleWaveSound(): boolean {
  if (playing) {
    stopWaveSound();
    return false;
  }

  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;

    if (!waveCtx) {
      const ctx = new AC();
      const bufSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // 粉红/布朗混合柔和海浪白噪声
      let b0 = 0,
        b1 = 0,
        b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.015) * 1.65;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      // 低通滤波器：随 8 秒周期缓慢开合，模拟海潮拍岸与退去
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.7;

      const swellGain = ctx.createGain();
      swellGain.gain.value = 0.65;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.125; // 约 8 秒一次温柔潮汐呼吸

      const lfoFilterDepth = ctx.createGain();
      lfoFilterDepth.gain.value = 210;

      const lfoAmpDepth = ctx.createGain();
      lfoAmpDepth.gain.value = 0.28;

      lfo.connect(lfoFilterDepth);
      lfoFilterDepth.connect(filter.frequency);
      lfo.connect(lfoAmpDepth);
      lfoAmpDepth.connect(swellGain.gain);

      const master = ctx.createGain();
      master.gain.value = 0.0001;

      noise.connect(filter);
      filter.connect(swellGain);
      swellGain.connect(master);
      master.connect(ctx.destination);

      noise.start();
      lfo.start();

      waveCtx = ctx;
      masterGain = master;
      lfoOsc = lfo;
    }

    if (waveCtx.state === 'suspended') {
      waveCtx.resume().catch(() => {});
    }
    if (masterGain && waveCtx) {
      const now = waveCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.linearRampToValueAtTime(0.085, now + 0.6);
    }
    playing = true;
    return true;
  } catch {
    playing = false;
    return false;
  }
}

export function disposeWaveSound() {
  stopWaveSound();
  if (lfoOsc) {
    // 保持 AudioContext 以便用户返回继续听，只需淡出静音即可
  }
}
