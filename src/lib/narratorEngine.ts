"use client";

import { khmerAudio } from "@/lib/audioEngine";

export type NarratorLang = "km" | "en";

/**
 * Dual-Language Documentary Voice Narrator Engine (Khmer + English).
 * Primary playback: Pre-generated crystal-clear local MP3 narration tracks
 * (`/audio/narration/{monumentId}/{lang}/stage-{0..5}.mp3`) played on a
 * pre-unlocked HTMLAudioElement so both Khmer (km) and English (en) sound
 * unmistakably rich and reliable across every browser!
 * Secondary fallback: Web Speech API + documentary reading timer.
 */
class NarratorEngine {
  private muted = false;
  private audioEl: HTMLAudioElement | null = null;
  private fallbackTimer: number | null = null;
  private currentId = 0;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = "auto";
    }
    return this.audioEl;
  }

  /**
   * Call synchronously inside a click/tap handler (e.g. "ENTER & WATCH HOW IT WAS BUILT")
   * so Chrome/Safari immediately unlocks HTMLAudio playback without blocking autoplay!
   */
  public unlock() {
    const audio = this.ensureAudio();
    if (!audio) return;
    // Unlock audio element silently if idle
    if (audio.paused && !audio.src) {
      audio.muted = true;
      audio.play().catch(() => {});
      audio.pause();
      audio.muted = false;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore
      }
    }
  }

  public init() {
    this.ensureAudio();
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stopPlaybackOnly();
      khmerAudio.setDucking(false);
    }
  }

  public isMuted() {
    return this.muted;
  }

  private clearTimer() {
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  private stopPlaybackOnly() {
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.onplay = null;
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public stop() {
    this.currentId += 1;
    this.clearTimer();
    this.stopPlaybackOnly();
  }

  /**
   * Plays the spoken documentary narration for the given monument, language, and stage.
   * Uses local MP3 voiceover first (works 100% in both Khmer & English!), with
   * Web Speech API & documentary timer fallback.
   */
  public speakStage(opts: {
    monumentId: string;
    stage: number;
    lang: NarratorLang;
    text: string;
    onStart?: () => void;
    onEnd?: () => void;
  }) {
    this.stop();
    const myId = this.currentId;
    const estMs = Math.max(6200, Math.min(12500, opts.text.length * (opts.lang === "km" ? 72 : 64)));

    const finish = () => {
      if (this.currentId !== myId) return;
      this.clearTimer();
      opts.onEnd?.();
    };

    if (this.muted) {
      opts.onStart?.();
      this.fallbackTimer = window.setTimeout(finish, estMs);
      return;
    }

    const audio = this.ensureAudio();
    const mp3Url = `/audio/narration/${opts.monumentId}/${opts.lang}/stage-${opts.stage}.mp3?v=5`;

    if (audio) {
      audio.src = mp3Url;
      audio.volume = 1.0;
      audio.playbackRate = 1.0;

      audio.onplay = () => {
        if (this.currentId !== myId) return;
        khmerAudio.pauseAmbientForNarrator(true);
        opts.onStart?.();
      };

      audio.onended = () => {
        if (this.currentId !== myId) return;
        this.clearTimer();
        // Graceful 1.1s cinematic breath before advancing to the next construction chapter
        this.fallbackTimer = window.setTimeout(finish, 1100);
      };

      audio.onerror = () => {
        if (this.currentId !== myId) return;
        this.fallbackToSpeechOrTimer(myId, opts.text, opts.lang, estMs, opts.onStart, finish);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (this.currentId !== myId) return;
          this.fallbackToSpeechOrTimer(myId, opts.text, opts.lang, estMs, opts.onStart, finish);
        });
      }
      return;
    }

    this.fallbackToSpeechOrTimer(myId, opts.text, opts.lang, estMs, opts.onStart, finish);
  }

  private fallbackToSpeechOrTimer(
    myId: number,
    text: string,
    lang: NarratorLang,
    estMs: number,
    onStart?: () => void,
    finish?: () => void
  ) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onStart?.();
      this.fallbackTimer = globalThis.setTimeout(() => finish?.(), estMs) as unknown as number;
      return;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      synth.resume();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === "km" ? "km-KH" : "en-US";
      const voices = synth.getVoices();
      const targetPrefix = lang === "km" ? "km" : "en";
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix) && /daniel|samantha|google/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
      if (preferred) utter.voice = preferred;
      utter.rate = 0.9;
      utter.pitch = 0.94;
      utter.volume = 0.95;

      const startTs = performance.now();
      utter.onstart = () => {
        if (this.currentId !== myId) return;
        khmerAudio.setDucking(true);
        onStart?.();
      };
      utter.onend = () => {
        if (this.currentId !== myId) return;
        khmerAudio.setDucking(false);
        const elapsed = performance.now() - startTs;
        this.clearTimer();
        const waitMs = elapsed < 2600 ? Math.max(3800, estMs - elapsed) : 1100;
        this.fallbackTimer = window.setTimeout(() => finish?.(), waitMs);
      };
      utter.onerror = () => {
        if (this.currentId !== myId) return;
        khmerAudio.setDucking(false);
        this.clearTimer();
        this.fallbackTimer = window.setTimeout(() => finish?.(), estMs);
      };

      synth.speak(utter);
      this.fallbackTimer = window.setTimeout(() => {
        if (this.currentId !== myId) return;
        finish?.();
      }, estMs + 5000);
    } catch {
      onStart?.();
      this.fallbackTimer = window.setTimeout(() => finish?.(), estMs);
    }
  }
}

export const khmerNarrator = new NarratorEngine();
