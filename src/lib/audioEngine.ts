"use client";

/**
 * Authentic Traditional Khmer Audio Engine (Zero Gong, Zero Electronic Synths):
 * - Background Sanctuary Music: Pure recorded Cambodian classical Khloy bamboo flute
 *   and gentle Chhing finger cymbals (`/audio/angkor-khmer-ambient.mp3`).
 * - Complete Silence During Narrator: Background ambient music STOPS completely whenever
 *   the 3D Documentary Narrator is active, and only resumes upon closing the documentary.
 * - Mandala Circular Scroll Audio: Soft velvety rotating resonance (`/audio/sfx/mandala-khmer-turn.mp3`)
 *   blended with delicate temple breeze — serene, sacred, zero loud gong strikes!
 */
class KhmerAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private mandalaTurnBuffer: AudioBuffer | null = null;
  private sfxLoading = false;

  private ambientEl: HTMLAudioElement | null = null;
  private ambientFadeRaf = 0;

  private isEnabled = true;
  private isInitialized = false;
  private isPausedForNarrator = false;
  private isUnlocked = false;

  private lastWhisperTime = 0;
  private lastMandalaTime = 0;
  private unlockListeners = new Set<(unlocked: boolean) => void>();

  public subscribeUnlock(cb: (unlocked: boolean) => void) {
    this.unlockListeners.add(cb);
    cb(this.isAudioRunning());
    return () => {
      this.unlockListeners.delete(cb);
    };
  }

  private notifyUnlock() {
    const running = this.isAudioRunning();
    this.unlockListeners.forEach((cb) => cb(running));
  }

  public isAudioRunning(): boolean {
    const ctxOk = Boolean(this.ctx && this.ctx.state === "running");
    const ambOk = Boolean(this.ambientEl && !this.ambientEl.paused);
    return this.isUnlocked || ctxOk || ambOk;
  }

  public init() {
    if (this.isInitialized || typeof window === "undefined") return;

    // 1. User-supplied authentic Khmer Chapei Dong Veng & Chhing soundtrack
    const amb = new Audio("/audio/angkor-khmer-ambient.mp3?v=4");
    amb.loop = true;
    amb.preload = "auto";
    amb.volume = 0;
    this.ambientEl = amb;

    // 2. Web Audio API for ultra-soft sand whispers & silky circular Mandala turn resonance
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (AudioCtx) {
      try {
        this.ctx = new AudioCtx();
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.isEnabled ? 0.85 : 0.0001;
        this.sfxGain.connect(this.ctx.destination);
        this.noiseBuffer = this.createSandNoiseBuffer(this.ctx);
        this.ctx.onstatechange = () => this.notifyUnlock();
        this.loadKhmerSfxBuffers();
      } catch {
        // Fallback if Web Audio is unavailable
      }
    }

    this.isInitialized = true;
    this.notifyUnlock();
  }

  private loadKhmerSfxBuffers() {
    if (!this.ctx || this.sfxLoading || this.mandalaTurnBuffer) return;
    this.sfxLoading = true;

    fetch("/audio/sfx/mandala-khmer-turn.mp3?v=3")
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr && this.ctx ? this.ctx.decodeAudioData(arr) : null))
      .then((buf) => {
        if (buf) this.mandalaTurnBuffer = buf;
      })
      .catch(() => {})
      .finally(() => {
        this.sfxLoading = false;
      });
  }

  private fadeAmbientTo(targetVol: number, durationMs = 600, pauseAtZero = false) {
    if (!this.ambientEl) return;
    if (this.ambientFadeRaf) cancelAnimationFrame(this.ambientFadeRaf);

    const el = this.ambientEl;
    const startVol = el.volume;
    const startTs = performance.now();

    if (targetVol > 0.001 && el.paused) {
      el.play()
        .then(() => {
          this.isUnlocked = true;
          this.notifyUnlock();
        })
        .catch(() => {});
    }

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTs) / Math.max(1, durationMs));
      const ease = t * t * (3 - 2 * t);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ease));
      if (t < 1) {
        this.ambientFadeRaf = requestAnimationFrame(tick);
      } else {
        this.ambientFadeRaf = 0;
        if (pauseAtZero && targetVol <= 0.001) {
          el.pause();
        }
      }
    };
    this.ambientFadeRaf = requestAnimationFrame(tick);
  }

  public unlock(_playWelcomeTouch = false) {
    if (!this.isInitialized) this.init();

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx
        .resume()
        .then(() => {
          this.isUnlocked = true;
          this.notifyUnlock();
        })
        .catch(() => {});
    } else if (this.ctx && this.ctx.state === "running") {
      this.isUnlocked = true;
    }

    if (this.ambientEl && this.isEnabled && !this.isPausedForNarrator) {
      this.fadeAmbientTo(0.32, 750, false);
    }

    if (this.sfxGain && this.ctx && this.isEnabled) {
      this.sfxGain.gain.setTargetAtTime(0.85, this.ctx.currentTime, 0.15);
    }
    this.notifyUnlock();
  }

  /**
   * COMPLETELY STOPS background ambient music whenever the Narrator / 3D Documentary is open!
   * Resumes smoothly ONLY when exiting back to the main sanctuary.
   */
  public pauseAmbientForNarrator(paused: boolean) {
    this.isPausedForNarrator = paused;
    if (!this.ambientEl) return;
    if (paused) {
      this.fadeAmbientTo(0, 260, true);
    } else if (this.isEnabled && this.isUnlocked) {
      this.fadeAmbientTo(0.32, 850, false);
    }
  }

  public setDucking(ducked: boolean) {
    this.pauseAmbientForNarrator(ducked);
  }

  private createSandNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.994 * b0 + white * 0.08;
      b1 = 0.965 * b1 + white * 0.16;
      b2 = white * 0.25;
      data[i] = (b0 + b1 + b2) * 0.22;
    }
    return buffer;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (enabled && !this.isInitialized) this.init();

    if (this.ambientEl) {
      if (enabled && !this.isPausedForNarrator) {
        if (this.isUnlocked) {
          this.fadeAmbientTo(0.32, 500, false);
        }
      } else {
        this.fadeAmbientTo(0, 320, true);
      }
    }

    if (this.ctx && this.sfxGain) {
      if (enabled && this.ctx.state === "suspended") {
        this.ctx
          .resume()
          .then(() => {
            this.isUnlocked = true;
            this.notifyUnlock();
          })
          .catch(() => {});
      }
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.85 : 0.0001, this.ctx.currentTime, 0.18);
    }
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  private prepareSfx(): boolean {
    if (!this.isEnabled) return false;
    if (!this.isInitialized) this.init();
    if (!this.ctx || !this.sfxGain) return false;
    if (this.ctx.state === "suspended") {
      this.ctx
        .resume()
        .then(() => {
          this.isUnlocked = true;
          this.notifyUnlock();
        })
        .catch(() => {});
    }
    if (!this.mandalaTurnBuffer) this.loadKhmerSfxBuffers();
    return true;
  }

  public setSectionAtmosphere(sectionIndex: number) {
    if (!this.isEnabled) return;
    if (sectionIndex === 3) {
      this.playTransitionWhoosh(1);
    }
  }

  /** Soft velvety breeze upon reaching the Mandala threshold (NO gong!) */
  public playMandalaPortal() {
    this.playTransitionWhoosh(1);
  }

  /**
   * Soft, Velvety Circular Khmer Mandala Turning Resonance (Zero Gong!)
   * Smoothly rises in pitch as the 6 concentric carved Angkor rings rotate open.
   */
  public playMandalaTurn(progress: number) {
    if (!this.prepareSfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    if (now - this.lastMandalaTime < 0.24) return;
    this.lastMandalaTime = now;

    if (this.mandalaTurnBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.mandalaTurnBuffer;
      src.playbackRate.value = 0.86 + Math.max(0, Math.min(1, progress)) * 0.3;

      const maxOffset = Math.max(0.1, this.mandalaTurnBuffer.duration - 1.4);
      const offset = Math.min(maxOffset, 0.2 + progress * Math.min(1.2, maxOffset));

      const gain = this.ctx.createGain();
      const peak = 0.22 + progress * 0.1;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

      src.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now, offset, 1.35);
    }

    this.playSandWhisper(0.32 + progress * 0.25);
  }

  public playSandWhisper(intensity = 0.5) {
    if (this.isPausedForNarrator) return;
    if (!this.prepareSfx() || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    if (now - this.lastWhisperTime < 0.11) return;
    this.lastWhisperTime = now;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1200 + Math.min(intensity, 1) * 1400;
    filter.Q.value = 2.0;

    const gain = this.ctx.createGain();
    const peak = Math.min(0.11, 0.03 + intensity * 0.07);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now, Math.random() * 1.8, 0.28);
  }

  /** Ultra-gentle temple air whisper on hover (no gong, no synth beeps!) */
  public playHoverChime(_pitchMultiplier = 1) {
    if (this.isPausedForNarrator) return;
    this.playSandWhisper(0.28);
  }

  /** Soft warm Angkor sanctuary breeze swell on section transitions */
  public playTransitionWhoosh(direction: 1 | -1 = 1) {
    if (this.isPausedForNarrator) return;
    if (!this.prepareSfx() || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(direction > 0 ? 300 : 860, now);
    filter.frequency.exponentialRampToValueAtTime(direction > 0 ? 860 : 280, now + 0.7);
    filter.Q.value = 1.1;

    const airGain = this.ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.linearRampToValueAtTime(0.11, now + 0.16);
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    src.connect(filter);
    filter.connect(airGain);
    airGain.connect(this.sfxGain);
    src.start(now, 0, 0.9);
  }

  /** Soft airy transition when entering a Crystal Relic or Monument Documentary */
  public playCrystalEnter() {
    this.playTransitionWhoosh(1);
  }

  public playMorphSlide() {
    if (this.isPausedForNarrator) return;
    this.playTransitionWhoosh(1);
  }
}

export const khmerAudio = new KhmerAudioEngine();
