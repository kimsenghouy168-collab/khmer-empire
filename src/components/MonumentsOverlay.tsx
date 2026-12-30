"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight, Compass } from "lucide-react";
import { MONUMENTS } from "@/data/khmerData";
import { MonumentId } from "@/data/monumentExpeditions";
import { khmerAudio } from "@/lib/audioEngine";
import { khmerNarrator } from "@/lib/narratorEngine";
import { Language, UI_COPY } from "@/lib/i18n";

interface MonumentsOverlayProps {
  active: boolean;
  monumentIndex: number;
  lang: Language;
  onSelectMonument: (index: number) => void;
  onExploreMonument: (id: MonumentId) => void;
}

export default function MonumentsOverlay({
  active,
  monumentIndex,
  lang,
  onSelectMonument,
  onExploreMonument,
}: MonumentsOverlayProps) {
  const infoRef = useRef<HTMLDivElement | null>(null);
  const current = MONUMENTS[monumentIndex];
  const tm = UI_COPY[lang].monuments;
  const curCopy = tm.items[monumentIndex] ?? tm.items[0];

  useEffect(() => {
    if (!active || !infoRef.current) return;
    gsap.fromTo(
      infoRef.current.querySelectorAll(".mon-reveal"),
      { y: 16, opacity: 0, filter: "blur(4px)" },
      {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
      }
    );
  }, [monumentIndex, active]);

  const prev = () => {
    khmerAudio.playMorphSlide();
    onSelectMonument((monumentIndex - 1 + MONUMENTS.length) % MONUMENTS.length);
  };

  const next = () => {
    khmerAudio.playMorphSlide();
    onSelectMonument((monumentIndex + 1) % MONUMENTS.length);
  };

  return (
    <div
      aria-hidden={!active}
      className={`pointer-events-none absolute inset-0 z-25 flex flex-col justify-between px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-20 transition-opacity duration-700 sm:px-11 sm:pb-10 ${
        active ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <div />

      {/* Left & Right Minimal Circular Navigation Arrows */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          tabIndex={active ? 0 : -1}
          onClick={prev}
          onMouseEnter={() => active && khmerAudio.playHoverChime(0.95)}
          aria-label="Previous Khmer Monument"
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#d6ab62]/30 bg-[#120e0a]/45 text-[#e8ce9c] backdrop-blur-sm transition-all duration-400 hover:scale-105 hover:border-[#ebd096] hover:bg-[#1e170f]/75 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <ChevronLeft className="h-4 w-4 stroke-[1.3]" />
        </button>

        <button
          type="button"
          tabIndex={active ? 0 : -1}
          onClick={next}
          onMouseEnter={() => active && khmerAudio.playHoverChime(1.05)}
          aria-label="Next Khmer Monument"
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#d6ab62]/30 bg-[#120e0a]/45 text-[#e8ce9c] backdrop-blur-sm transition-all duration-400 hover:scale-105 hover:border-[#ebd096] hover:bg-[#1e170f]/75 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <ChevronRight className="h-4 w-4 stroke-[1.3]" />
        </button>
      </div>

      {/* Bottom Split Bar matching 05-particle-monuments.jpg exact minimalism */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div ref={infoRef} className="max-w-lg">
          <span className="mon-reveal block text-[11px] tracking-[0.26em] text-[#c7b392]/80">
            {current.index} / 0{MONUMENTS.length}
          </span>
          <h2
            className={`mon-reveal mt-1.5 font-normal text-[#f4e6cc] ${
              lang === "km"
                ? "font-khmer text-[clamp(2rem,3.8vw,3.3rem)] leading-[1.2] tracking-normal"
                : "font-display text-[clamp(2.2rem,4.2vw,3.7rem)] leading-none tracking-[0.08em]"
            }`}
          >
            {curCopy.name}
          </h2>
          <p
            className={`mon-reveal mt-2 text-[#c7b392]/80 ${
              lang === "km"
                ? "font-khmer text-[12.5px] tracking-normal"
                : "text-[10px] tracking-[0.24em] uppercase"
            }`}
          >
            {curCopy.subtitle}
          </p>

          <button
            type="button"
            tabIndex={active ? 0 : -1}
            onClick={() => {
              if (!active) return;
              // Unlock BOTH Web Audio & HTMLAudio Narrator synchronously inside the user click!
              khmerAudio.unlock();
              khmerNarrator.unlock();
              khmerAudio.playCrystalEnter();
              onExploreMonument(current.id as MonumentId);
            }}
            onMouseEnter={() => active && khmerAudio.playHoverChime(1.14)}
            className={`mon-reveal group mt-4 inline-flex items-center gap-2.5 border border-[#d6ab62]/55 bg-[#2a2015]/75 px-4 py-2 text-[#f6e6c5] outline-none backdrop-blur-sm transition-all duration-400 hover:border-[#f2d28b] hover:bg-[#3c2d1d]/90 hover:shadow-[0_0_24px_rgba(214,171,98,0.28)] focus:outline-none ${
              lang === "km"
                ? "font-khmer text-[12.5px] tracking-normal"
                : "text-[10px] tracking-[0.22em] uppercase"
            } ${active ? "pointer-events-auto" : "pointer-events-none"}`}
          >
            <Compass className="h-3.5 w-3.5 text-[#e6c278] transition-transform duration-500 group-hover:rotate-45" />
            <span>{tm.enterBtn}</span>
          </button>
        </div>

        {/* Horizontal Hairline Monument Selector */}
        <div
          className={`flex flex-wrap items-center gap-4 border-t border-[#d6ab62]/22 pt-3 sm:gap-10 sm:pt-3.5 ${
            active ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {MONUMENTS.map((m, idx) => {
            const isSelected = idx === monumentIndex;
            const itemLabel = tm.items[idx]?.name ?? m.name;
            return (
              <button
                key={m.id}
                type="button"
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  khmerAudio.unlock();
                  if (idx !== monumentIndex) {
                    khmerAudio.playMorphSlide();
                    onSelectMonument(idx);
                  }
                }}
                onMouseEnter={() => active && khmerAudio.playHoverChime(1 + idx * 0.08)}
                className="group relative flex items-center text-left transition-colors"
              >
                <span
                  className={`absolute -top-[15px] left-0 h-[1.5px] bg-[#ead098] transition-all duration-500 ${
                    isSelected
                      ? "w-full opacity-100"
                      : "w-0 opacity-0 group-hover:w-1/2 group-hover:opacity-50"
                  }`}
                />
                <span
                  className={`transition-colors duration-300 ${
                    lang === "km"
                      ? "font-khmer text-[12.5px] tracking-normal"
                      : "text-[11px] tracking-[0.2em] uppercase"
                  } ${
                    isSelected
                      ? "text-[#f2e2c4]"
                      : "text-[#bfa989]/45 group-hover:text-[#d9c4a1]/80"
                  }`}
                >
                  <span className="mr-1.5 font-display text-[10px] text-[#d6ab62]/80">{m.index}</span>
                  {itemLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
