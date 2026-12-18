import { WeaponType } from '../types/game';

/**
 * Lightweight procedural Web Audio API sound effects (zero external audio files).
 * Layered waveforms for punchy SRPG combat juice.
 */
export class SfxPlayer {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(duration: number, volume = 0.08, delay = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public playUiClick(): void {
    this.playTone(620, 820, 0.055, 'triangle', 0.085);
  }

  public playRotate(): void {
    this.playTone(320, 480, 0.12, 'sine', 0.08);
  }

  public playMove(): void {
    this.playTone(210, 280, 0.075, 'triangle', 0.09);
    this.playTone(270, 340, 0.075, 'triangle', 0.07, 0.065);
  }

  public playCast(): void {
    // Rising crystalline charge-up
    this.playTone(300, 620, 0.24, 'sine', 0.11);
    this.playTone(450, 920, 0.22, 'triangle', 0.07, 0.04);
  }

  public playAttack(weaponType?: WeaponType): void {
    switch (weaponType) {
      case 'bow':
        // Bowstring twang + arrow whoosh
        this.playTone(680, 210, 0.14, 'triangle', 0.14);
        this.playNoiseBurst(0.11, 0.07, 0.02);
        break;
      case 'staff':
      case 'orb':
      case 'harp':
        this.playTone(440, 880, 0.2, 'sine', 0.12);
        this.playTone(660, 990, 0.18, 'triangle', 0.08, 0.04);
        break;
      case 'fist':
        this.playTone(190, 60, 0.14, 'sawtooth', 0.16);
        this.playNoiseBurst(0.08, 0.09, 0.01);
        break;
      default:
        // Sharp blade slash + air whoosh
        this.playTone(620, 140, 0.12, 'sawtooth', 0.12);
        this.playNoiseBurst(0.09, 0.08, 0.01);
        break;
    }
  }

  public playHit(heavy = false): void {
    // Layered visceral JRPG impact: sub-bass thump + mid punch + crisp crunch
    this.playTone(heavy ? 115 : 95, 28, heavy ? 0.24 : 0.16, 'sine', heavy ? 0.24 : 0.18);
    this.playTone(heavy ? 240 : 175, 48, heavy ? 0.18 : 0.12, 'sawtooth', heavy ? 0.16 : 0.12);
    this.playNoiseBurst(heavy ? 0.16 : 0.09, heavy ? 0.16 : 0.1);
    if (heavy) {
      this.playCrit();
    }
  }

  public playCrit(): void {
    // Metallic blade-ring + high crystalline chime
    this.playTone(980, 1480, 0.18, 'triangle', 0.13, 0.015);
    this.playTone(1320, 1980, 0.22, 'sine', 0.09, 0.04);
  }

  public playUltimateCutIn(): void {
    // Dramatic full-screen JRPG ultimate cut-in: resonant gong + rising arcane sweep + sub drop
    this.playTone(110, 42, 0.55, 'sawtooth', 0.20, 0);
    this.playTone(220, 660, 0.36, 'triangle', 0.14, 0.03);
    this.playTone(440, 1320, 0.42, 'sine', 0.12, 0.08);
    this.playNoiseBurst(0.24, 0.14, 0.02);
    this.playTone(880, 1760, 0.30, 'triangle', 0.11, 0.22);
  }

  public playMagic(): void {
    // Layered arcane burst + resonant shimmer
    this.playTone(220, 72, 0.34, 'sawtooth', 0.15);
    this.playTone(523, 1046, 0.28, 'sine', 0.14, 0.02);
    this.playTone(784, 1568, 0.26, 'triangle', 0.10, 0.06);
    this.playNoiseBurst(0.24, 0.13, 0.03);
  }

  public playHeal(): void {
    // Warm shimmering arpeggio
    this.playTone(523, 659, 0.16, 'sine', 0.11);
    this.playTone(659, 784, 0.18, 'sine', 0.11, 0.08);
    this.playTone(784, 1046, 0.26, 'triangle', 0.1, 0.16);
  }

  public playMastery(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq * 1.02, 0.34, 'triangle', 0.13, idx * 0.065);
    });
  }

  public playVictory(): void {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.28, 'triangle', 0.13, idx * 0.11);
    });
  }

  public playThunder(): void {
    // Distant rolling thunderclap: initial crack + low rumbling sub-bass decay
    this.playNoiseBurst(0.28, 0.14, 0);
    this.playTone(95, 32, 0.65, 'sawtooth', 0.14, 0.04);
    this.playNoiseBurst(0.85, 0.11, 0.16);
    this.playTone(62, 26, 0.9, 'sine', 0.16, 0.22);
  }

  public playDefeat(): void {
    const notes = [330, 293.66, 261.63, 196];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq * 0.96, 0.32, 'sawtooth', 0.09, idx * 0.14);
    });
  }
}

export const sfx = new SfxPlayer();
