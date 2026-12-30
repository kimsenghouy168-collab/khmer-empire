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
      className={`pointer-events-none absolute inset-0 z-25 flex flex-col justify-end px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-20 transition-opacity duration-700 sm:px-12 lg:justify-center lg:px-14 lg:py-16 ${
        active ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      {/* Mobile-only bottom readability scrim so text NEVER clashes with the 3D crystal above it */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#090806]/92 via-[#090806]/65 to-transparent lg:hidden"
      />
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

      {/* Main Split Composition: stacked cleanly at bottom on portrait mobile, classic side-split on desktop */}
      <div className="relative grid grid-cols-1 items-end gap-4 lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Left Monumental Editorial Typography */}
        <div className="lg:col-span-4">
          <p
            className={`realm-reveal text-[#c7b392]/85 ${
              lang === "km"
                ? "font-khmer text-[11.5px] tracking-normal sm:text-[12px]"
                : "text-[10px] tracking-[0.26em] uppercase"
            }`}
          >
            {tr.chapterTitle}
          </p>
          <h2
            className={`realm-reveal mt-1.5 font-normal text-[#f3e5cb] lg:mt-2.5 ${
              lang === "km"
                ? "font-khmer text-[clamp(1.75rem,6vw,3.7rem)] leading-[1.18] tracking-normal"
                : "font-display text-[clamp(2rem,6vw,4.2rem)] leading-[1.06] tracking-[0.08em]"
            }`}
          >
            {isAngkorWat ? (
              <>
                {tr.nameLine1}
                <br className="hidden lg:inline" />{" "}
                {tr.nameLine2}
              </>
            ) : (
              tr.fullName
            )}
          </h2>
          <p
            className={`realm-reveal mt-1.5 text-[#cbb592]/85 lg:mt-3 ${
              lang === "km"
                ? "font-khmer text-[11.5px] tracking-normal sm:text-[12px]"
                : "text-[10.5px] tracking-[0.22em] uppercase sm:text-[11px]"
            }`}
          >
            {tr.era}
          </p>
          <p
            className={`realm-reveal mt-2.5 max-w-[360px] leading-relaxed text-[#d9c8ab]/88 lg:mt-4 lg:max-w-[320px] ${
              lang === "km" ? "font-khmer text-[12.5px] sm:text-[13.5px]" : "font-editorial text-[14.5px] sm:text-[16px]"
            }`}
          >
            {tr.summary}
          </p>
        </div>

        {/* Center space strictly reserved for the floating Photorealistic 3D Crystal */}
        <div className="hidden lg:col-span-4 lg:block" />

        {/* Right Architectural Callout & Interactive Enter Button */}
        <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:gap-12 lg:pl-8">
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
              className={`realm-reveal group relative mt-1 inline-flex items-center gap-2.5 rounded-full border border-[#d6ab62]/50 bg-[#1a140d]/70 px-5 py-2.5 text-center backdrop-blur-sm transition-all duration-500 hover:border-[#efd194] hover:bg-[#261d13]/85 lg:ml-auto lg:mr-8 lg:mt-6 lg:flex lg:h-24 lg:w-24 lg:justify-center lg:bg-[#120f0b]/30 lg:p-0 lg:hover:scale-108 ${
                active ? "pointer-events-auto" : "pointer-events-none"
              } ${isCrystalHovered ? "border-[#efd194] lg:scale-108" : ""}`}
            >
              <span className="hidden lg:absolute lg:-inset-2 lg:block lg:rounded-full lg:border lg:border-[#d6ab62]/20 lg:transition-transform lg:duration-700 lg:group-hover:scale-105" />
              <span
                className={`leading-snug text-[#f0e0c3] lg:px-2 ${
                  lang === "km"
                    ? "font-khmer text-[12px] tracking-normal lg:text-[10.5px]"
                    : "text-[10px] tracking-[0.22em] uppercase lg:text-[9px]"
                }`}
              >
                {tr.cta}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[#e7cf98] lg:hidden" />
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
              className={`realm-reveal group mt-1 flex items-center gap-3 text-left transition-transform duration-500 lg:mt-10 lg:gap-4 ${
                active ? "pointer-events-auto" : "pointer-events-none"
              } ${isCrystalHovered ? "scale-105" : ""}`}
            >
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#d6ab62]/45 bg-[#121611]/60 backdrop-blur-sm transition-all duration-500 group-hover:scale-108 group-hover:border-[#e7cf98] lg:h-16 lg:w-16 lg:bg-[#121611]/45">
                <ChevronRight className="h-4 w-4 stroke-[1.3] text-[#e7cf98] transition-transform duration-300 group-hover:translate-x-0.5 lg:h-5 lg:w-5" />
              </div>
              <span
                className={`text-[#eadbc0]/90 group-hover:text-white ${
                  lang === "km"
                    ? "font-khmer text-[12.5px] tracking-normal lg:text-[13px]"
                    : "text-[10.5px] tracking-[0.22em] uppercase lg:text-[11px]"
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
