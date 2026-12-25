"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ChevronRight } from "lucide-react";
import { RealmDetail } from "@/data/khmerData";
import { khmerAudio } from "@/lib/audioEngine";
import { Language, UI_COPY } from "@/lib/i18n";

interface RealmOverlayProps {
  realm: RealmDetail;
  active: boolean;
  isCrystalHovered: boolean;
  lang: Language;
  onEnterDetail: () => void;
}

export default function RealmOverlay({
  realm,
  active,
  isCrystalHovered,
  lang,
  onEnterDetail,
}: RealmOverlayProps) {
  const tr = UI_COPY[lang].realms[realm.id];
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const leftLineRef = useRef<SVGPathElement | null>(null);
  const rightLineRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const items = wrap.querySelectorAll(".realm-reveal");
    if (active) {
      gsap.fromTo(
        items,
        { y: 20, opacity: 0, filter: "blur(5px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.1,
          stagger: 0.09,
          delay: 0.2,
          ease: "power3.out",
        }
      );

      [leftLineRef.current, rightLineRef.current].forEach((path, i) => {
        if (!path) return;
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len, opacity: 0 },
          {
            strokeDashoffset: 0,
            opacity: 0.52,
            duration: 1.15,
            delay: 0.4 + i * 0.14,
            ease: "power2.out",
          }
        );
      });
    } else {
      gsap.to(items, { y: -14, opacity: 0, duration: 0.45, ease: "power2.in" });
    }
  }, [active]);

  const isAngkorWat = realm.id === "angkor-wat";

  return (
    <div
      ref={wrapRef}
      aria-hidden={!active}
      className={`pointer-events-none absolute inset-0 z-25 flex flex-col justify-center px-8 py-16 transition-opacity duration-700 sm:px-14 ${
        active ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      {/* Razor-thin architectural hairline callout leader lines connecting typography directly to crystal */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        aria-hidden="true"
      >
        {isAngkorWat ? (
          <>
            <path
              ref={leftLineRef}
              d="M 355 340 L 520 340 L 580 398"
              fill="none"
              stroke="#d6ab62"
              strokeWidth="0.9"
              opacity="0.52"
            />
            <path
              ref={rightLineRef}
              d="M 852 345 L 912 285 L 990 285"
              fill="none"
              stroke="#d6ab62"
              strokeWidth="0.9"
              opacity="0.52"
            />
          </>
        ) : (
          <path
            ref={rightLineRef}
            d="M 838 380 L 892 325 L 970 325"
            fill="none"
            stroke="#c5b57e"
            strokeWidth="0.9"
            opacity="0.52"
          />
        )}
      </svg>

      {/* Main Split Composition matching concepts 02 & 03 */}
      <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Monumental Editorial Typography */}
        <div className="lg:col-span-4">
          <p
            className={`realm-reveal text-[#c7b392]/85 ${
              lang === "km"
                ? "font-khmer text-[12px] tracking-normal"
                : "text-[10px] tracking-[0.26em] uppercase"
            }`}
          >
            {tr.chapterTitle}
          </p>
          <h2
            className={`realm-reveal mt-2.5 font-normal text-[#f3e5cb] ${
              lang === "km"
                ? "font-khmer text-[clamp(2.2rem,4vw,3.7rem)] leading-[1.2] tracking-normal"
                : "font-display text-[clamp(2.4rem,4.5vw,4.2rem)] leading-[1.06] tracking-[0.08em]"
            }`}
          >
            {isAngkorWat ? (
              <>
                {tr.nameLine1}
                <br />
                {tr.nameLine2}
              </>
            ) : (
              tr.fullName
            )}
          </h2>
          <p
            className={`realm-reveal mt-3 text-[#cbb592]/80 ${
              lang === "km"
                ? "font-khmer text-[12px] tracking-normal"
                : "text-[11px] tracking-[0.22em] uppercase"
            }`}
          >
            {tr.era}
          </p>
          <p
            className={`realm-reveal mt-4 max-w-[320px] leading-relaxed text-[#d9c8ab]/85 ${
              lang === "km" ? "font-khmer text-[13.5px]" : "font-editorial text-[16px]"
            }`}
          >
            {tr.summary}
          </p>
        </div>

        {/* Center space strictly reserved for the floating Photorealistic 3D Crystal */}
        <div className="hidden lg:col-span-4 lg:block" />

        {/* Right Architectural Callout & Interactive Circular Enter Button */}
        <div className="flex flex-col items-start gap-12 lg:col-span-4 lg:pl-8">
          <div className="realm-reveal -mt-10 hidden max-w-[260px] lg:block">
            <p
              className={`leading-relaxed text-[#dfd0b4]/85 ${
                lang === "km"
                  ? "font-khmer text-[12px] tracking-normal"
                  : "text-[10px] tracking-[0.24em] uppercase"
              }`}
            >
              {tr.calloutText}
            </p>
          </div>

          {isAngkorWat ? (
            <button
              type="button"
              tabIndex={active ? 0 : -1}
              onClick={() => {
                if (!active) return;
                khmerAudio.unlock();
                khmerAudio.playCrystalEnter();
                onEnterDetail();
              }}
              onMouseEnter={() => active && khmerAudio.playHoverChime(1.1)}
              className={`realm-reveal group relative ml-auto mr-8 mt-6 flex h-24 w-24 items-center justify-center rounded-full border border-[#d6ab62]/45 bg-[#120f0b]/30 text-center backdrop-blur-sm transition-all duration-500 hover:scale-108 hover:border-[#efd194] hover:bg-[#1e170f]/60 ${
                active ? "pointer-events-auto" : "pointer-events-none"
              } ${isCrystalHovered ? "scale-108 border-[#efd194]" : ""}`}
            >
              <span className="absolute -inset-2 rounded-full border border-[#d6ab62]/20 transition-transform duration-700 group-hover:scale-105" />
              <span
                className={`px-2 leading-snug text-[#f0e0c3] ${
                  lang === "km"
                    ? "font-khmer text-[10.5px] tracking-normal"
                    : "text-[9px] tracking-[0.22em] uppercase"
                }`}
              >
                {tr.cta}
              </span>
            </button>
          ) : (
            <button
              type="button"
              tabIndex={active ? 0 : -1}
              onClick={() => {
                if (!active) return;
                khmerAudio.unlock();
                khmerAudio.playCrystalEnter();
                onEnterDetail();
              }}
              onMouseEnter={() => active && khmerAudio.playHoverChime(1.1)}
              className={`realm-reveal group mt-10 flex items-center gap-4 text-left transition-transform duration-500 ${
                active ? "pointer-events-auto" : "pointer-events-none"
              } ${isCrystalHovered ? "scale-105" : ""}`}
            >
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#d6ab62]/40 bg-[#121611]/45 backdrop-blur-sm transition-all duration-500 group-hover:scale-108 group-hover:border-[#e7cf98]">
                <ChevronRight className="h-5 w-5 stroke-[1.2] text-[#e7cf98] transition-transform duration-300 group-hover:translate-x-0.5" />
              </div>
              <span
                className={`text-[#eadbc0]/90 group-hover:text-white ${
                  lang === "km"
                    ? "font-khmer text-[13px] tracking-normal"
                    : "text-[11px] tracking-[0.24em] uppercase"
                }`}
              >
                {tr.cta}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
