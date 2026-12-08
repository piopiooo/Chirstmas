import { CAROLS } from '../types/tree';
import type { CarolId } from '../types/tree';

type NoteStep = [string, number, string?]; // [melodyNote, beats, optionalBassNote]

const NOTE_FREQ: Record<string, number> = {
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

type SynthCarolId = 'jingle' | 'wish' | 'silent';

const CAROLS_SCORE: Record<SynthCarolId, { tempoSec: number; steps: NoteStep[] }> = {
  jingle: {
    tempoSec: 0.31,
    steps: [
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G3'],
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G3'],
      ['E5', 1, 'C4'], ['G5', 1], ['C5', 1.5, 'E4'], ['D5', 0.5], ['E5', 4, 'C4'],
      ['F5', 1, 'F4'], ['F5', 1], ['F5', 1.5, 'A3'], ['F5', 0.5],
      ['F5', 1, 'C4'], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['E5', 1, 'G3'], ['D5', 1], ['D5', 1, 'B3'], ['E5', 1], ['D5', 2, 'G3'], ['G5', 2, 'G4'],
    ],
  },
  wish: {
    tempoSec: 0.34,
    steps: [
      ['D4', 1, 'G3'], ['G4', 1, 'B3'], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['Fs4', 0.5],
      ['E4', 1, 'C4'], ['E4', 1], ['E4', 1],
      ['A4', 1, 'D4'], ['A4', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5],
      ['Fs4', 1, 'D4'], ['D4', 1], ['D4', 1],
      ['B4', 1, 'G3'], ['B4', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5],
      ['G4', 1, 'E4'], ['E4', 1], ['D4', 0.5], ['D4', 0.5],
      ['E4', 1, 'C4'], ['A4', 1, 'D4'], ['Fs4', 1], ['G4', 3, 'G3'],
    ],
  },
  silent: {
    tempoSec: 0.44,
    steps: [
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'G3'],
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'G3'],
      ['D5', 2, 'G4'], ['D5', 1], ['B4', 3, 'G3'],
      ['C5', 2, 'C4'], ['C5', 1], ['G4', 3, 'E4'],
      ['A4', 2, 'F4'], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1],
      ['G4', 1.5, 'C4'], ['A4', 0.5], ['G4', 1], ['E4', 3, 'C4'],
    ],
  },
};

export class MusicBoxSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private activeAudioSrc: string | null = null;
  private playing = false;
  private carol: CarolId = 'christmasLot';
  private stepIdx = 0;
  private timer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.55;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, durationSec: number, gainPeak: number, type: OscillatorType): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playSparkleChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      window.setTimeout(() => {
        if (!this.ctx) return;
        this.playTone(freq, 0.38, 0.08, 'sine');
      }, i * 55);
    });
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private stopAudioTrack(): void {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    }
  }

  private startAudioTrack(src: string): boolean {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return false;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.loop = true;
      this.audioEl.volume = 0.65;
    }
    if (this.activeAudioSrc !== src) {
      this.audioEl.src = src;
      this.activeAudioSrc = src;
    }
    this.audioEl.currentTime = 0;
    void this.audioEl.play().catch(() => {
      // Ignore autoplay promise rejection if browser blocks without gesture
    });
    return true;
  }

  private beginCurrentCarol(): boolean {
    this.clearTimer();
    this.stopAudioTrack();
    const meta = CAROLS.find((c) => c.id === this.carol);
    if (meta?.audioSrc) {
      return this.startAudioTrack(meta.audioSrc);
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.stepIdx = 0;
    this.tick();
    return true;
  }

  public setCarol(carol: CarolId): void {
    this.carol = carol;
    this.stepIdx = 0;
    if (this.playing) {
      this.beginCurrentCarol();
    }
  }

  public start(carol?: CarolId): boolean {
    if (carol) this.carol = carol;
    this.playing = true;
    const ok = this.beginCurrentCarol();
    if (!ok) this.playing = false;
    return ok;
  }

  public stop(): void {
    this.playing = false;
    this.clearTimer();
    this.stopAudioTrack();
  }

  public dispose(): void {
    this.stop();
    if (this.audioEl) {
      this.audioEl.src = '';
      this.audioEl = null;
      this.activeAudioSrc = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private tick(): void {
    if (!this.playing) return;
    if (this.carol !== 'jingle' && this.carol !== 'wish' && this.carol !== 'silent') return;
    const score = CAROLS_SCORE[this.carol];
    const [note, beats, bass] = score.steps[this.stepIdx];
    const dur = beats * score.tempoSec;
    const freq = NOTE_FREQ[note];
    if (freq) {
      // Celesta fundamental + soft shimmer harmonic
      this.playTone(freq, dur * 1.15, 0.14, 'sine');
      this.playTone(freq * 2, dur * 0.55, 0.03, 'triangle');
    }
    if (bass && NOTE_FREQ[bass]) {
      this.playTone(NOTE_FREQ[bass], dur * 1.3, 0.06, 'triangle');
    }

    this.stepIdx = (this.stepIdx + 1) % score.steps.length;
    const pauseMs = this.stepIdx === 0 ? 1100 : 0;
    this.timer = window.setTimeout(() => this.tick(), dur * 1000 + pauseMs);
  }
}
