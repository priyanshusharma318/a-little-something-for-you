"use client";

import { birthdayConfig } from "@/config/birthdayConfig";

/**
 * Lightweight, zero-dependency Web Audio synthesizer for gentle music-box BGM
 * and crisp, pleasant UI sound effects (pop, confetti chime, card flip, etc.).
 * Automatically unlocks on the first user gesture per browser autoplay policy.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmEnabled = false;
  private sfxEnabled = true;
  private bgmTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private noteIndex = 0;

  // Warm, gentle music-box arpeggio in F major / D minor dreamy progression
  private readonly melody = [
    523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
    587.33, 698.46, 880.0, 698.46,  // D5 F5 A5 F5
    493.88, 659.25, 783.99, 659.25, // B4 E5 G5 E5
    440.0, 523.25, 659.25, 523.25,  // A4 C5 E5 C5
    349.23, 440.0, 523.25, 659.25,  // F4 A4 C5 E5
    392.0, 493.88, 587.33, 783.99,  // G4 B4 D5 G5
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isBgmEnabled() {
    return this.bgmEnabled;
  }

  public isSfxEnabled() {
    return this.sfxEnabled;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public startBgm() {
    if (this.bgmEnabled) return;
    this.bgmEnabled = true;

    if (birthdayConfig.customBackgroundMusicUrl) {
      if (!this.htmlAudio) {
        this.htmlAudio = new Audio(birthdayConfig.customBackgroundMusicUrl);
        this.htmlAudio.loop = true;
        this.htmlAudio.volume = 0.35;
      }
      this.htmlAudio.play().catch(() => {});
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const scheduleNext = () => {
      if (!this.bgmEnabled) return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.noteIndex += 1;
      this.playMusicBoxNote(freq, 0.045, 1.35);
      this.bgmTimer = window.setTimeout(scheduleNext, 540);
    };

    scheduleNext();
  }

  public stopBgm() {
    this.bgmEnabled = false;
    if (this.bgmTimer !== null) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
  }

  public toggleBgm(): boolean {
    if (this.bgmEnabled) {
      this.stopBgm();
      return false;
    }
    this.startBgm();
    return true;
  }

  private playMusicBoxNote(freq: number, volume = 0.05, duration = 1.1) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 2, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    subOsc.connect(subGain);
    subGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + duration + 0.05);
    subOsc.stop(now + duration + 0.05);
  }

  public playPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playFlip() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSparkle() {
    if (!this.sfxEnabled) return;
    const notes = [659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      window.setTimeout(() => this.playMusicBoxNote(n, 0.07, 0.55), idx * 70);
    });
  }

  public playCelebration() {
    if (!this.sfxEnabled) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      window.setTimeout(() => this.playMusicBoxNote(n, 0.08, 1.2), idx * 90);
    });
  }

  public playCandleBlow() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Soft filtered noise puff
    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  public playBoing() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.28);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playTypeTick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(750 + Math.random() * 180, now);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }
}

export const soundEngine = new SoundEngine();
