/**
 * Lightweight Web Audio API sound synthesizer for gentle cotton-needle cross-stitch feedback.
 * Zero external audio dependencies; fails silently if AudioContext is unavailable or blocked.
 */
class StitchAudioEngine {
  private ctx: AudioContext | null = null;
  private lastPlayTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Play a soft, crisp wooden-hoop & taut linen needle-pull sound.
   */
  playStitch(isErase = false): void {
    const nowMs = performance.now();
    if (nowMs - this.lastPlayTime < 38) return;
    this.lastPlayTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Short tonal wooden tap (needle puncturing taut linen on hoop)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';

    // Subtle organic pitch variation so continuous stitching feels alive
    const pitchJitter = (Math.random() - 0.5) * 90;
    const baseFreq = isErase ? 360 : 680;
    osc.frequency.setValueAtTime(baseFreq + pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(isErase ? 180 : 290, now + 0.042);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(isErase ? 0.045 : 0.065, now + 0.004);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.055);

    // 2. Micro filtered noise whisper (cotton thread gliding through linen weave)
    const bufferSize = Math.floor(ctx.sampleRate * 0.032);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isErase ? 1400 : 2400, now);
    filter.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(isErase ? 0.03 : 0.05, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
  }
}

export const stitchAudio = new StitchAudioEngine();
