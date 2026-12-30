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
  onOpenAtlas: () => void;
  onOpenRepatriation: () => void;
  onOpenReliefs: () => void;
  onToggleSound: () => void;
}

export default function NavigationBar({
  sectionIndex,
  isLoaded,
  soundEnabled,
  lang,
  onToggleLang,
  onNavigate,
  onOpenAtlas,
  onOpenRepatriation,
  onOpenReliefs,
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
      className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 transition-opacity duration-700 ease-out sm:px-10 sm:py-5 ${
        isCrystal ? "border-b border-[#d6ab62]/15 py-3.5 sm:py-4" : ""
      } ${isLoaded ? "opacity-100" : "opacity-0"}`}
    >
      {/* Left Brand Mark — consistent width so logo never jumps/glitches during section transitions! */}
      <button
        type="button"
        onClick={() => {
          if (sectionIndex !== 0) {
            khmerAudio.playTransitionWhoosh(-1);
            onNavigate(0);
          }
        }}
        onMouseEnter={() => khmerAudio.playHoverChime(1.0)}
        className="pointer-events-auto group flex shrink-0 items-center gap-2.5 text-left outline-none focus:outline-none sm:gap-3"
      >
        <svg
          viewBox="0 0 36 36"
          className="h-5 w-5 shrink-0 text-[#d6ab62]/85 transition-transform duration-700 group-hover:rotate-45 sm:h-6 sm:w-6"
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
        <span
          className={`whitespace-nowrap text-[#e8d7b9] ${
            lang === "km"
              ? "font-khmer text-[14px] tracking-normal sm:text-[15px]"
              : "font-display text-[12px] tracking-[0.26em] sm:text-[14px]"
          }`}
        >
          {t.brand}
        </span>
      </button>

      {/* Center Navigation Links on Hero */}
      {isHero && (
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto hidden items-center gap-7 lg:flex"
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
                    : "text-[10px] tracking-[0.26em] uppercase"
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
          <span className="h-3 w-[1px] bg-[#d6ab62]/25" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.12);
              onOpenAtlas();
            }}
            onMouseEnter={() => khmerAudio.playHoverChime(1.04)}
            className={`nav-link-line text-[#c4b090]/78 outline-none transition-colors duration-300 hover:text-[#f5e7ce] focus:outline-none ${
              lang === "km"
                ? "font-khmer text-[12.5px] tracking-normal"
                : "text-[10px] tracking-[0.26em] uppercase"
            }`}
          >
            {lang === "km" ? "ផែនទីចក្រភព" : "Imperial Atlas"}
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.15);
              onOpenRepatriation();
            }}
            onMouseEnter={() => khmerAudio.playHoverChime(1.08)}
            className={`nav-link-line text-[#c4b090]/78 outline-none transition-colors duration-300 hover:text-[#f5e7ce] focus:outline-none ${
              lang === "km"
                ? "font-khmer text-[12.5px] tracking-normal"
                : "text-[10px] tracking-[0.26em] uppercase"
            }`}
          >
            {lang === "km" ? "រតនសម្បត្តិវិលត្រឡប់" : "Returning Home"}
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.18);
              onOpenReliefs();
            }}
            onMouseEnter={() => khmerAudio.playHoverChime(1.1)}
            className={`nav-link-line text-[#c4b090]/78 outline-none transition-colors duration-300 hover:text-[#f5e7ce] focus:outline-none ${
              lang === "km"
                ? "font-khmer text-[12.5px] tracking-normal"
                : "text-[10px] tracking-[0.26em] uppercase"
            }`}
          >
            {lang === "km" ? "ចម្លាក់ថ្មអង្គរ" : "Bas-Reliefs"}
          </button>
        </nav>
      )}

      {/* Right Index Counter, Minimal Typographic Museum Actions, Language Switcher & Audio Toggle */}
      <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-4">
        {sectionIndex > 0 && !isMonuments && (
          <span className="hidden whitespace-nowrap font-display text-[10.5px] tracking-[0.2em] text-[#d6ab62]/85 tabular-nums lg:inline sm:text-[11px] sm:tracking-[0.24em]">
            0{sectionIndex} / 04
          </span>
        )}

        {/* Unified Editorial Top-Bar Actions — Pure Typography, Matching Antique Gold & Sandstone */}
        <div className="flex items-center rounded-full border border-[#d6ab62]/30 bg-[#14100b]/72 p-0.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.12);
              onOpenAtlas();
            }}
            className="whitespace-nowrap rounded-full px-2 py-0.5 text-[#e8d5b3] transition-colors hover:bg-[#2a2013]/85 hover:text-[#fff3d6] sm:px-3"
          >
            <span
              className={
                lang === "km"
                  ? "font-khmer text-[10px] sm:text-[11px]"
                  : "font-display text-[8.5px] tracking-[0.16em] uppercase sm:text-[9.5px]"
              }
            >
              {lang === "km" ? "ផែនទី" : "Atlas"}
            </span>
          </button>
          <span className="h-3 w-[1px] bg-[#d6ab62]/25" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.16);
              onOpenRepatriation();
            }}
            className="whitespace-nowrap rounded-full px-2 py-0.5 text-[#e8d5b3] transition-colors hover:bg-[#2a2013]/85 hover:text-[#fff3d6] sm:px-3"
          >
            <span
              className={
                lang === "km"
                  ? "font-khmer text-[10px] sm:text-[11px]"
                  : "font-display text-[8.5px] tracking-[0.16em] uppercase sm:text-[9.5px]"
              }
            >
              <span className="sm:hidden">{lang === "km" ? "រតនៈ" : "Returns"}</span>
              <span className="hidden sm:inline">
                {lang === "km" ? "រតនសម្បត្តិ" : "Returns"}
              </span>
            </span>
          </button>
          <span className="h-3 w-[1px] bg-[#d6ab62]/25" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.2);
              onOpenReliefs();
            }}
            className="whitespace-nowrap rounded-full px-2 py-0.5 text-[#e8d5b3] transition-colors hover:bg-[#2a2013]/85 hover:text-[#fff3d6] sm:px-3"
          >
            <span
              className={
                lang === "km"
                  ? "font-khmer text-[10px] sm:text-[11px]"
                  : "font-display text-[8.5px] tracking-[0.16em] uppercase sm:text-[9.5px]"
              }
            >
              <span className="sm:hidden">{lang === "km" ? "ចម្លាក់" : "Reliefs"}</span>
              <span className="hidden sm:inline">
                {lang === "km" ? "ចម្លាក់ថ្ម" : "Reliefs"}
              </span>
            </span>
          </button>
        </div>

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
