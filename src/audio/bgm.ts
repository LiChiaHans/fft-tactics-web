import { BattlePhase } from '../types/game';

export type BgmTrack = 'title' | 'tavern' | 'battle' | 'boss';

const TRACK_URLS: Record<BgmTrack, string> = {
  title: './audio/bgm_title.wav',
  tavern: './audio/bgm_tavern.wav',
  battle: './audio/bgm_battle.wav',
  boss: './audio/bgm_boss.wav',
};

const TARGET_VOLUME = 0.34;

export class BgmManager {
  private audio: HTMLAudioElement | null = null;
  private currentTrack: BgmTrack | null = null;
  private muted = false;
  private unlocked = false;
  private fadeTimer: number | null = null;

  public unlock(): void {
    this.unlocked = true;
    if (this.audio && this.currentTrack && !this.muted && this.audio.paused) {
      this.audio.play().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.audio) return;
    if (muted) {
      this.audio.pause();
    } else if (this.currentTrack && this.unlocked) {
      this.audio.volume = TARGET_VOLUME;
      this.audio.play().catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playForPhase(phase: BattlePhase, stageIndex: number): void {
    let track: BgmTrack = 'title';
    if (phase === 'title' || phase === 'worldmap' || phase === 'dialogue') {
      track = 'title';
    } else if (phase === 'prep') {
      track = 'tavern';
    } else if (phase === 'battle') {
      track = stageIndex === 4 || stageIndex === 6 ? 'boss' : 'battle';
    } else {
      track = 'title';
    }
    this.playTrack(track);
  }

  public playTrack(track: BgmTrack): void {
    if (typeof Audio === 'undefined') return;
    if (this.currentTrack === track && this.audio) {
      if (!this.muted && this.unlocked && this.audio.paused) {
        this.audio.play().catch(() => {});
      }
      return;
    }

    this.currentTrack = track;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
    }

    const el = new Audio(TRACK_URLS[track]);
    el.loop = true;
    el.volume = 0;
    this.audio = el;

    if (!this.muted && this.unlocked) {
      el.play()
        .then(() => {
          this.fadeIn(el);
        })
        .catch(() => {});
    }
  }

  private fadeIn(el: HTMLAudioElement): void {
    let vol = 0;
    this.fadeTimer = window.setInterval(() => {
      if (this.audio !== el || this.muted) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        return;
      }
      vol = Math.min(TARGET_VOLUME, vol + 0.04);
      el.volume = vol;
      if (vol >= TARGET_VOLUME && this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 60);
  }
}

export const bgm = new BgmManager();
