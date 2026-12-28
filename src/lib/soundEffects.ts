import type { ReelScene, SketchMotif } from '../types/reel';

export type SoundEffectType = 'sketch' | 'whoosh' | 'chime' | 'coin' | 'cross' | 'pop';

export interface SoundEvent {
  id: string;
  time: number;
  type: SoundEffectType;
  intensity?: number;
  pitch?: number;
  duration?: number;
}

const noiseBufferCache = new WeakMap<AudioContext, AudioBuffer>();

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const existing = noiseBufferCache.get(ctx);
  if (existing) return existing;
  const length = Math.floor(ctx.sampleRate * 1.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Slight pink tilt for natural paper texture
    last = (last + 0.08 * white) / 1.08;
    data[i] = white * 0.65 + last * 0.35;
  }
  noiseBufferCache.set(ctx, buffer);
  return buffer;
}

/**
 * Triggers a refined, studio-grade procedural Foley sound effect into `destination`.
 * Used both for real-time preview playback and muxed HD video export.
 */
export function triggerSoundEffect(
  ctx: AudioContext,
  destination: AudioNode,
  event: SoundEvent,
  masterVolume: number,
) {
  const vol = Math.max(0, Math.min(1, masterVolume)) * (event.intensity ?? 1);
  if (vol <= 0.005) return;

  const now = ctx.currentTime + 0.005;
  const pitch = event.pitch ?? 1;

  if (event.type === 'sketch') {
    const dur = event.duration ?? 0.36;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1150 * pitch, now);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 * pitch, now);
    bp.frequency.linearRampToValueAtTime(3100 * pitch, now + dur * 0.45);
    bp.frequency.linearRampToValueAtTime(2100 * pitch, now + dur);
    bp.Q.setValueAtTime(1.6, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4600, now);

    // Subtle rhythmic pen-tip grain modulation
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(14, now);
    lfoGain.gain.setValueAtTime(0.038 * vol, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.15 * vol, now + 0.035);
    env.gain.setValueAtTime(0.12 * vol, now + Math.max(0.06, dur - 0.08));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    lfo.connect(lfoGain);
    lfoGain.connect(env.gain);
    src.connect(hp);
    hp.connect(bp);
    bp.connect(lp);
    lp.connect(env);
    env.connect(destination);

    src.start(now);
    lfo.start(now);
    src.stop(now + dur + 0.03);
    lfo.stop(now + dur + 0.03);
    return;
  }

  if (event.type === 'whoosh') {
    const dur = event.duration ?? 0.28;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(360, now);
    bp.frequency.exponentialRampToValueAtTime(1450 * pitch, now + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    bp.Q.setValueAtTime(1.4, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16 * vol, now + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(env);
    env.connect(destination);

    src.start(now);
    src.stop(now + dur + 0.03);
    return;
  }

  if (event.type === 'pop') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(210 * pitch, now + 0.075);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.20 * vol, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(env);
    env.connect(destination);
    osc.start(now);
    osc.stop(now + 0.095);
    return;
  }

  if (event.type === 'chime') {
    const baseFreq = 784 * pitch; // Warm G5 bell
    const partials = [
      { mult: 1, gain: 0.14, decay: 0.42 },
      { mult: 1.5, gain: 0.06, decay: 0.30 },
      { mult: 2.0, gain: 0.04, decay: 0.22 },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.mult, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(p.gain * vol, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(env);
      env.connect(destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    }
    return;
  }

  if (event.type === 'coin') {
    const freqs = [1760 * pitch, 2637 * pitch];
    freqs.forEach((f, idx) => {
      const start = now + idx * 0.042;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime((idx === 0 ? 0.11 : 0.13) * vol, start + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);

      osc.connect(env);
      env.connect(destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
    return;
  }

  if (event.type === 'cross') {
    // Crisp brisk marker swipe + soft low muted thud
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900 * pitch, now);
    bp.frequency.exponentialRampToValueAtTime(950, now + 0.16);
    bp.Q.setValueAtTime(1.2, now);

    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.0001, now);
    nEnv.gain.linearRampToValueAtTime(0.18 * vol, now + 0.02);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    src.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(destination);
    src.start(now);
    src.stop(now + 0.19);

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(185, now);
    thud.frequency.exponentialRampToValueAtTime(92, now + 0.12);

    const tEnv = ctx.createGain();
    tEnv.gain.setValueAtTime(0.0001, now);
    tEnv.gain.linearRampToValueAtTime(0.16 * vol, now + 0.01);
    tEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    thud.connect(tEnv);
    tEnv.connect(destination);
    thud.start(now);
    thud.stop(now + 0.16);
  }
}

/**
 * Generates an expressive, motif-aware timeline of drawing sound effects
 * aligned to the exact draw fractions of each scene.
 */
export function buildSoundEventsForScenes(scenes: ReelScene[]): SoundEvent[] {
  const events: SoundEvent[] = [];

  const push = (
    scene: ReelScene,
    frac: number,
    type: SoundEffectType,
    opts?: { intensity?: number; pitch?: number; duration?: number },
  ) => {
    const dur = Math.max(0.2, scene.endTime - scene.startTime);
    const time = scene.startTime + dur * frac;
    events.push({
      id: `${scene.id}-${type}-${Math.round(frac * 1000)}`,
      time,
      type,
      ...opts,
    });
  };

  scenes.forEach((scene, idx) => {
    if (idx > 0) {
      push(scene, 0.0, 'whoosh', { intensity: 0.85, pitch: 1.0 });
    }

    const m: SketchMotif = scene.motif;

    if (m === 'sleeping_account_risk') {
      push(scene, 0.04, 'sketch', { duration: 0.40, intensity: 0.9 });
      push(scene, 0.36, 'sketch', { duration: 0.36, pitch: 1.08 });
      push(scene, 0.66, 'pop', { pitch: 1.05, intensity: 0.9 });
      push(scene, 0.76, 'cross', { intensity: 0.95 });
    } else if (m === 'inflation_prices_rise') {
      push(scene, 0.14, 'sketch', { duration: 0.42, pitch: 1.08 });
      push(scene, 0.44, 'pop', { pitch: 0.95, intensity: 0.85 });
      push(scene, 0.62, 'pop', { pitch: 1.08, intensity: 0.85 });
      push(scene, 0.80, 'coin', { pitch: 1.15, intensity: 0.9 });
    } else if (m === 'ten_k_zero_interest') {
      push(scene, 0.06, 'sketch', { duration: 0.38 });
      push(scene, 0.24, 'coin', { pitch: 1.0, intensity: 0.9 });
      push(scene, 0.44, 'sketch', { duration: 0.36, pitch: 0.9 });
      push(scene, 0.74, 'cross', { intensity: 0.9 });
    } else if (m === 'inflation_three_percent') {
      push(scene, 0.14, 'pop', { pitch: 0.92, intensity: 0.85 });
      push(scene, 0.32, 'pop', { pitch: 1.05, intensity: 0.85 });
      push(scene, 0.50, 'pop', { pitch: 1.18, intensity: 0.9 });
      push(scene, 0.64, 'sketch', { duration: 0.40, pitch: 1.1 });
    } else if (m === 'yield_vs_inflation') {
      push(scene, 0.06, 'sketch', { duration: 0.38 });
      push(scene, 0.30, 'whoosh', { pitch: 1.0, intensity: 0.8 });
      push(scene, 0.56, 'pop', { pitch: 1.05, intensity: 0.9 });
      push(scene, 0.76, 'pop', { pitch: 0.86, intensity: 0.95 });
    } else if (m === 'negative_real_yield') {
      push(scene, 0.14, 'sketch', { duration: 0.34 });
      push(scene, 0.24, 'pop', { pitch: 1.04, intensity: 0.9 });
      push(scene, 0.38, 'sketch', { duration: 0.34, pitch: 1.08 });
      push(scene, 0.48, 'pop', { pitch: 0.92, intensity: 0.9 });
      push(scene, 0.66, 'cross', { intensity: 0.95 });
    } else if (m === 'emerys_subscribe_outro') {
      push(scene, 0.06, 'sketch', { duration: 0.40, pitch: 1.1 });
      push(scene, 0.28, 'sketch', { duration: 0.36, pitch: 1.0 });
      push(scene, 0.60, 'whoosh', { pitch: 1.15, intensity: 0.8 });
      push(scene, 0.78, 'chime', { pitch: 1.18, intensity: 1.0 });
    } else if (m === 'bank_vault_question') {
      push(scene, 0.05, 'sketch', { duration: 0.42, intensity: 0.9 });
      push(scene, 0.30, 'coin', { pitch: 0.95, intensity: 0.8 });
      push(scene, 0.44, 'sketch', { duration: 0.40, pitch: 1.08 });
      push(scene, 0.78, 'pop', { pitch: 1.15, intensity: 0.95 });
    } else if (m === 'split_savings') {
      push(scene, 0.10, 'sketch', { duration: 0.40 });
      push(scene, 0.40, 'chime', { pitch: 1.05, intensity: 0.85 });
      push(scene, 0.50, 'sketch', { duration: 0.42, pitch: 0.92 });
      push(scene, 0.78, 'cross', { intensity: 0.95 });
    } else if (m === 'flat_zero_interest') {
      push(scene, 0.06, 'sketch', { duration: 0.44 });
      push(scene, 0.38, 'coin', { pitch: 0.9, intensity: 0.75 });
      push(scene, 0.50, 'sketch', { duration: 0.38, pitch: 0.88 });
      push(scene, 0.74, 'cross', { intensity: 0.9 });
    } else if (m === 'inflation_erosion') {
      push(scene, 0.14, 'sketch', { duration: 0.45, pitch: 1.1 });
      push(scene, 0.42, 'cross', { pitch: 1.1, intensity: 0.85 });
      push(scene, 0.52, 'sketch', { duration: 0.45, pitch: 0.9 });
      push(scene, 0.78, 'pop', { pitch: 0.85, intensity: 0.85 });
    } else if (m === 'ten_k_example') {
      push(scene, 0.06, 'sketch', { duration: 0.36 });
      push(scene, 0.20, 'coin', { pitch: 1.0, intensity: 0.9 });
      push(scene, 0.30, 'whoosh', { pitch: 1.15, intensity: 0.75 });
      push(scene, 0.54, 'sketch', { duration: 0.36, pitch: 1.05 });
      push(scene, 0.64, 'coin', { pitch: 1.12, intensity: 0.9 });
      push(scene, 0.80, 'cross', { intensity: 0.85 });
    } else if (m === 'shrinking_basket') {
      push(scene, 0.06, 'sketch', { duration: 0.40 });
      push(scene, 0.28, 'pop', { pitch: 1.05, intensity: 0.85 });
      push(scene, 0.44, 'whoosh', { pitch: 0.9, intensity: 0.8 });
      push(scene, 0.58, 'sketch', { duration: 0.36, pitch: 0.95 });
      push(scene, 0.82, 'cross', { intensity: 0.85 });
    } else if (m === 'three_criteria') {
      push(scene, 0.06, 'sketch', { duration: 0.34 });
      push(scene, 0.24, 'pop', { pitch: 0.95, intensity: 0.9 });
      push(scene, 0.34, 'sketch', { duration: 0.34, pitch: 1.05 });
      push(scene, 0.54, 'pop', { pitch: 1.12, intensity: 0.9 });
      push(scene, 0.66, 'sketch', { duration: 0.34, pitch: 1.15 });
      push(scene, 0.84, 'chime', { pitch: 1.12, intensity: 0.9 });
    } else if (m === 'safety_cushion') {
      push(scene, 0.06, 'sketch', { duration: 0.44 });
      push(scene, 0.30, 'whoosh', { pitch: 1.1, intensity: 0.8 });
      push(scene, 0.66, 'sketch', { duration: 0.36, pitch: 1.02 });
      push(scene, 0.78, 'chime', { pitch: 1.0, intensity: 0.9 });
    } else if (m === 'money_working') {
      push(scene, 0.06, 'sketch', { duration: 0.36 });
      push(scene, 0.28, 'cross', { intensity: 0.9 });
      push(scene, 0.44, 'whoosh', { pitch: 1.15, intensity: 0.85 });
      push(scene, 0.56, 'sketch', { duration: 0.44, pitch: 1.12 });
      push(scene, 0.78, 'chime', { pitch: 1.2, intensity: 1.0 });
    } else if (m === 'hourglass') {
      push(scene, 0.04, 'sketch', { duration: 0.38 });
      push(scene, 0.28, 'cross', { intensity: 0.9 });
      push(scene, 0.52, 'sketch', { duration: 0.42, pitch: 1.08 });
      push(scene, 0.78, 'chime', { pitch: 1.05, intensity: 0.9 });
    } else if (m === 'compound_curve') {
      push(scene, 0.05, 'sketch', { duration: 0.38 });
      push(scene, 0.38, 'sketch', { duration: 0.46, pitch: 1.14 });
      push(scene, 0.72, 'chime', { pitch: 1.15, intensity: 0.95 });
    } else if (m === 'three_pillars') {
      push(scene, 0.14, 'cross', { intensity: 0.8 });
      push(scene, 0.28, 'sketch', { duration: 0.34 });
      push(scene, 0.42, 'pop', { pitch: 0.95, intensity: 0.85 });
      push(scene, 0.60, 'pop', { pitch: 1.1, intensity: 0.85 });
      push(scene, 0.82, 'chime', { pitch: 1.15, intensity: 0.95 });
    } else if (m === 'waiting_mistake') {
      push(scene, 0.08, 'sketch', { duration: 0.40 });
      push(scene, 0.46, 'whoosh', { pitch: 0.9, intensity: 0.8 });
      push(scene, 0.72, 'cross', { intensity: 0.95 });
    } else {
      push(scene, 0.06, 'sketch', { duration: 0.38 });
      push(scene, 0.40, 'whoosh', { pitch: 1.1, intensity: 0.8 });
      push(scene, 0.66, 'chime', { pitch: 1.18, intensity: 1.0 });
    }
  });

  return events.sort((a, b) => a.time - b.time);
}
