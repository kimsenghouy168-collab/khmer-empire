"use client";

import React, { useState } from "react";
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
  onOpenQuiz: () => void;
  onOpenEquinox: () => void;
  onOpenHistorian: () => void;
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
  onOpenQuiz,
  onOpenEquinox,
  onOpenHistorian,
  onToggleSound,
}: NavigationBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = UI_COPY[lang];
  const isHero = sectionIndex === 0;
  const isCrystal = sectionIndex === 1 || sectionIndex === 2;
  const isMonuments = sectionIndex === 4;
  const isKm = lang === "km";

  const heroLinks = [
    { label: t.nav.chronicle, index: 0 },
    { label: t.nav.relics, index: 1 },
    { label: t.nav.monuments, index: 4 },
  ];

  const archiveItems = [
    {
      id: "atlas",
      num: "01",
      labelKm: "ផែនទីចក្រភព",
      shortKm: "ផែនទី",
      labelEn: "Imperial Atlas",
      shortEn: "Atlas",
      action: onOpenAtlas,
    },
    {
      id: "repatriation",
      num: "02",
      labelKm: "រតនសម្បត្តិវិលត្រឡប់",
      shortKm: "រតនសម្បត្តិ",
      labelEn: "Returning Home",
      shortEn: "Returns",
      action: onOpenRepatriation,
    },
    {
      id: "reliefs",
      num: "03",
      labelKm: "ចម្លាក់ថ្មអង្គរ",
      shortKm: "ចម្លាក់ថ្ម",
      labelEn: "Bas-Relief Archive",
      shortEn: "Reliefs",
      action: onOpenReliefs,
    },
    {
      id: "quiz",
      num: "04",
      labelKm: "ល្បងប្រាជ្ញា & ត្រាអង្គរ",
      shortKm: "ល្បងប្រាជ្ញា",
      labelEn: "Chronicle & Seal",
      shortEn: "Chronicle",
      action: onOpenQuiz,
    },
    {
      id: "equinox",
      num: "05",
      labelKm: "សមរាត្រី & មគ្គុទ្ទេសក៍",
      shortKm: "សមរាត្រី",
      labelEn: "Equinox & Visit",
      shortEn: "Equinox",
      action: onOpenEquinox,
    },
    {
      id: "historian",
      num: "06",
      labelKm: "អ្នកប្រវត្តិសាស្ត្រ & សិលាចារឹក",
      shortKm: "សិលាចារឹក",
      labelEn: "Historian & Stele",
      shortEn: "Historian",
      action: onOpenHistorian,
    },
  ];

  return (
    <header
      className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 transition-opacity duration-700 ease-out sm:px-10 sm:py-5 ${
        isCrystal ? "border-b border-[#d6ab62]/15 py-3.5 sm:py-4" : ""
      } ${isLoaded ? "opacity-100" : "opacity-0"}`}
    >
      {/* Left Brand Mark */}
      <button
        type="button"
        onClick={() => {
          setMobileMenuOpen(false);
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
            isKm
              ? "font-khmer text-[14px] tracking-normal sm:text-[15px]"
              : "font-display text-[12px] tracking-[0.26em] sm:text-[14px]"
          }`}
        >
          {t.brand}
        </span>
      </button>

      {/* Center Minimal Navigation on Hero (Desktop) */}
      {isHero && (
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto hidden items-center gap-7 xl:flex"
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
                  isKm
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
        </nav>
      )}

      {/* Right Index Counter, Unified Typographic Museum Menu, Language Switcher & Audio Toggle */}
      <div className="pointer-events-auto relative flex shrink-0 items-center gap-2 sm:gap-4">
        {sectionIndex > 0 && !isMonuments && (
          <span className="hidden whitespace-nowrap font-display text-[10.5px] tracking-[0.2em] text-[#d6ab62]/85 tabular-nums lg:inline sm:text-[11px] sm:tracking-[0.24em]">
            0{sectionIndex} / 04
          </span>
        )}

        {/* Desktop Unified Typographic Bar (Zero Generic Icons, Strictly Antique Gold & Sandstone) */}
        <div className="hidden items-center rounded-full border border-[#d6ab62]/30 bg-[#14100b]/74 p-0.5 backdrop-blur-sm lg:flex">
          {archiveItems.map((item, idx) => (
            <React.Fragment key={item.id}>
              {idx > 0 && (
                <span className="h-3 w-[1px] bg-[#d6ab62]/22" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={() => {
                  khmerAudio.unlock();
                  khmerAudio.playHoverChime(1.1 + idx * 0.03);
                  item.action();
                }}
                className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[#e8d5b3] outline-none transition-colors hover:bg-[#2a2013]/85 hover:text-[#fff3d6] focus:outline-none"
              >
                <span
                  className={
                    isKm
                      ? "font-khmer text-[11px]"
                      : "font-display text-[9px] tracking-[0.15em] uppercase"
                  }
                >
                  {isKm ? item.shortKm : item.shortEn}
                </span>
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Compact Mobile & Tablet Archive Trigger (Fits 390px iPhone with Zero Crowding!) */}
        <div className="relative lg:hidden">
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              khmerAudio.playHoverChime(1.1);
              setMobileMenuOpen((o) => !o);
            }}
            aria-expanded={mobileMenuOpen}
            className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/38 bg-[#14100b]/82 px-3 py-1 text-[#f2e1c2] backdrop-blur-sm transition-colors hover:border-[#f0c97a]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#e6be72]" />
            <span
              className={
                isKm
                  ? "font-khmer text-[11px]"
                  : "font-display text-[9.5px] tracking-[0.18em] uppercase"
              }
            >
              {isKm ? "បណ្ណសារ" : "Archive"}
            </span>
          </button>

          {mobileMenuOpen && (
            <>
              <div
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-40"
              />
              <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-56 overflow-hidden rounded-xl border border-[#d6ab62]/30 bg-[#0f0c08]/96 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-xl">
                {archiveItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      khmerAudio.unlock();
                      khmerAudio.playHoverChime(1.1 + idx * 0.04);
                      setMobileMenuOpen(false);
                      item.action();
                    }}
                    className="flex w-full items-baseline gap-3 rounded-lg px-3 py-2.5 text-left text-[#ebd9b8] transition-colors hover:bg-[#241b10] hover:text-[#fff3d6]"
                  >
                    <span className="font-display text-[10px] tracking-widest text-[#d6ab62]">
                      {item.num}
                    </span>
                    <span
                      className={
                        isKm
                          ? "font-khmer text-[12.5px]"
                          : "font-display text-[10.5px] tracking-[0.14em] uppercase"
                      }
                    >
                      {isKm ? item.labelKm : item.labelEn}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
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
              isKm ? "font-medium text-[#f5e3be]" : "text-[#bfa989]/45"
            }`}
          >
            ខ្មែរ
          </span>
          <span className="text-[#d6ab62]/35">|</span>
          <span
            className={`font-display text-[9.5px] tracking-[0.14em] transition-colors ${
              !isKm ? "font-medium text-[#f5e3be]" : "text-[#bfa989]/45"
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
