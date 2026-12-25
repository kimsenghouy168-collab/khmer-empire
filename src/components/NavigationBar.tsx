"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { khmerAudio } from "@/lib/audioEngine";
import { Language, UI_COPY } from "@/lib/i18n";

interface NavigationBarProps {
  sectionIndex: number;
  isLoaded: boolean;
  soundEnabled: boolean;
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (index: number) => void;
  onToggleSound: () => void;
}

export default function NavigationBar({
  sectionIndex,
  isLoaded,
  soundEnabled,
  lang,
  onToggleLang,
  onNavigate,
  onToggleSound,
}: NavigationBarProps) {
  const t = UI_COPY[lang];
  const isHero = sectionIndex === 0;
  const isCrystal = sectionIndex === 1 || sectionIndex === 2;
  const isMonuments = sectionIndex === 4;

  const heroLinks = [
    { label: t.nav.chronicle, index: 0 },
    { label: t.nav.relics, index: 1 },
    { label: t.nav.monuments, index: 4 },
  ];

  return (
    <header
      className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-7 py-5 transition-opacity duration-1000 ease-out sm:px-10 ${
        isCrystal ? "border-b border-[#d6ab62]/15 py-4" : ""
      } ${isLoaded ? "opacity-100" : "opacity-0"}`}
    >
      {/* Left Brand Mark: Lotus Mandala + ANGKOR on Hero; pure serif ANGKOR inside sanctuary */}
      <button
        type="button"
        onClick={() => {
          if (sectionIndex !== 0) {
            khmerAudio.playTransitionWhoosh(-1);
            onNavigate(0);
          }
        }}
        onMouseEnter={() => khmerAudio.playHoverChime(1.0)}
        className="pointer-events-auto group flex items-center gap-3 text-left outline-none focus:outline-none"
      >
        {isHero && (
          <svg
            viewBox="0 0 36 36"
            className="h-6 w-6 text-[#d6ab62]/85 transition-transform duration-700 group-hover:rotate-45"
            aria-hidden="true"
          >
            <polygon
              points="18,3 23,13 33,18 23,23 18,33 13,23 3,18 13,13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="18" cy="18" r="6" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="18" cy="18" r="1.8" fill="currentColor" />
          </svg>
        )}
        <span
          className={`text-[#e8d7b9] ${
            lang === "km"
              ? "font-khmer text-[15px] tracking-normal"
              : "font-display text-[13px] tracking-[0.28em] sm:text-[14px]"
          }`}
        >
          {t.brand}
        </span>
      </button>

      {/* Center Minimal Navigation */}
      {isHero && (
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto hidden items-center gap-9 md:flex"
        >
          {heroLinks.map((item) => {
            const isActive = item.index === 0;
            return (
              <button
                key={item.index}
                type="button"
                data-active={isActive}
                onClick={() => {
                  khmerAudio.unlock();
                  if (item.index !== sectionIndex) {
                    khmerAudio.playTransitionWhoosh(item.index > sectionIndex ? 1 : -1);
                    onNavigate(item.index);
                  }
                }}
                onMouseEnter={() => khmerAudio.playHoverChime(1.0)}
                className={`nav-link-line outline-none transition-colors duration-300 focus:outline-none ${
                  lang === "km"
                    ? "font-khmer text-[12.5px] tracking-normal"
                    : "text-[10px] tracking-[0.28em] uppercase"
                } ${
                  isActive
                    ? "text-[#f2e2c4]"
                    : "text-[#c4b090]/65 hover:text-[#f0dfc0]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Right Index Counter, Language Switcher (ខ្មែរ / EN) & Audio Toggle */}
      <div className="pointer-events-auto flex items-center gap-4 sm:gap-5">
        {sectionIndex > 0 && !isMonuments && (
          <span className="font-display text-[11px] tracking-[0.24em] text-[#d6ab62]/85 tabular-nums">
            0{sectionIndex} / 04
          </span>
        )}

        {/* Instant Khmer / English Switcher Pill */}
        <button
          type="button"
          onClick={() => {
            khmerAudio.unlock();
            khmerAudio.playHoverChime(1.12);
            onToggleLang();
          }}
          aria-label="Switch Language Khmer / English"
          className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/35 bg-[#16110c]/70 px-2.5 py-1 text-[10px] backdrop-blur-sm transition-colors hover:border-[#efd194]"
        >
          <span
            className={`font-khmer text-[11px] transition-colors ${
              lang === "km" ? "font-medium text-[#f5e3be]" : "text-[#bfa989]/45"
            }`}
          >
            ខ្មែរ
          </span>
          <span className="text-[#d6ab62]/35">|</span>
          <span
            className={`font-display text-[9.5px] tracking-[0.14em] transition-colors ${
              lang === "en" ? "font-medium text-[#f5e3be]" : "text-[#bfa989]/45"
            }`}
          >
            EN
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? "Mute ambient sound" : "Enable ambient sound"}
          title={soundEnabled ? "Sound On" : "Sound Muted — Click to Enable"}
          className="group flex items-center gap-2.5 text-[#d9c4a1]/80 outline-none transition-colors hover:text-[#f5e7ce] focus:outline-none"
        >
          {isMonuments ? (
            soundEnabled ? (
              <Volume2 className="h-4 w-4 stroke-[1.35]" />
            ) : (
              <VolumeX className="h-4 w-4 stroke-[1.35] opacity-70" />
            )
          ) : (
            <span className="flex h-4 items-center gap-[3px]">
              {[0.45, 0.9, 0.65, 1.0, 0.55].map((h, i) => (
                <span
                  key={i}
                  className={`w-[1.5px] rounded-full bg-[#d6ab62] transition-all duration-300 ${
                    soundEnabled ? "animate-pulse opacity-95" : "opacity-55"
                  }`}
                  style={{
                    height: soundEnabled ? `${Math.round(h * 14)}px` : `${Math.round(h * 9)}px`,
                    animationDelay: `${i * 140}ms`,
                  }}
                />
              ))}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
