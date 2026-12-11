"use client";

import { birthdayConfig } from "@/config/birthdayConfig";

/**
 * Lightweight, zero-dependency Web Audio synthesizer for gentle music-box BGM
 * and pleasant UI sound effects with full play/pause, mute/unmute, and volume control.
 * Respects browser autoplay restrictions (never starts unprompted before user gesture).
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmEnabled = false;
  private sfxEnabled = true;
  private muted = false;
  private volume = 0.65; // 0.0 - 1.0
  private bgmTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private noteIndex = 0;

  private readonly melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    493.88, 659.25, 783.99, 659.25,
    440.0, 523.25, 659.25, 523.25,
    349.23, 440.0, 523.25, 659.25,
    392.0, 493.88, 587.33, 783.99,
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

  private effectiveScale(): number {
    return this.muted ? 0 : this.volume;
  }

  public isBgmEnabled() {
    return this.bgmEnabled;
  }

  public isSfxEnabled() {
    return this.sfxEnabled;
  }

  public isMuted() {
    return this.muted;
  }

  public getVolume() {
    return this.volume;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.htmlAudio) {
      this.htmlAudio.muted = mute;
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.htmlAudio) {
      this.htmlAudio.volume = 0.45 * this.volume;
    }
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
      }
      this.htmlAudio.volume = 0.45 * this.volume;
      this.htmlAudio.muted = this.muted;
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
      this.bgmTimer = window.setTimeout(scheduleNext, 560);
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

  private playMusicBoxNote(freq: number, baseVolume = 0.045, duration = 1.1) {
    const scale = this.effectiveScale();
    if (scale <= 0) return;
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

    const targetVol = Math.max(0.0002, baseVolume * scale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(targetVol, now + 0.03);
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
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);

    gain.gain.setValueAtTime(0.2 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playFlip() {
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
    gain.gain.setValueAtTime(0.08 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSparkle() {
    if (!this.sfxEnabled || this.effectiveScale() <= 0) return;
    const notes = [659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      window.setTimeout(() => this.playMusicBoxNote(n, 0.065, 0.55), idx * 70);
    });
  }

  public playCelebration() {
    if (!this.sfxEnabled || this.effectiveScale() <= 0) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      window.setTimeout(() => this.playMusicBoxNote(n, 0.075, 1.2), idx * 90);
    });
  }

  public playCandleBlow() {
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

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
    gain.gain.setValueAtTime(0.16 * scale, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  public playBoing() {
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.28);

    gain.gain.setValueAtTime(0.15 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playTypeTick() {
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(750 + Math.random() * 180, now);
    gain.gain.setValueAtTime(0.016 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  public playRepulsorBlast() {
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.45);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(440, now);
    harmonic.frequency.exponentialRampToValueAtTime(1420, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * scale, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(gain);
    harmonic.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.5);
    harmonic.stop(now + 0.5);
  }

  public playInfinitySnap() {
    const scale = this.effectiveScale();
    if (!this.sfxEnabled || scale <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Crisp percussive snap transient + deep cosmic sub chord
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "triangle";
    clickOsc.frequency.setValueAtTime(1450, now);
    clickOsc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    clickGain.gain.setValueAtTime(0.28 * scale, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.08);

    [130.81, 196.0, 261.63, 392.0].forEach((freq) => {
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = "sine";
      pad.frequency.setValueAtTime(freq, now + 0.04);
      padGain.gain.setValueAtTime(0.001, now + 0.04);
      padGain.gain.linearRampToValueAtTime(0.09 * scale, now + 0.16);
      padGain.gain.exponentialRampToValueAtTime(0.0005, now + 1.15);
      pad.connect(padGain);
      padGain.connect(ctx.destination);
      pad.start(now + 0.04);
      pad.stop(now + 1.2);
    });
  }
}

export const soundEngine = new SoundEngine();
