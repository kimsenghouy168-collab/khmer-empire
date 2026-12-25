"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { khmerAudio } from "@/lib/audioEngine";
import { Language, UI_COPY } from "@/lib/i18n";

interface GatewayOverlayProps {
  active: boolean;
  mandalaProgress: number; // 0..1 circular scroll-through progress
  lang: Language;
  onPassThrough: () => void;
}

export default function GatewayOverlay({
  active,
  mandalaProgress,
  lang,
  onPassThrough,
}: GatewayOverlayProps) {
  const t = UI_COPY[lang].gateway;
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const els = wrapRef.current.querySelectorAll(".gw-reveal");
    if (active) {
      gsap.fromTo(
        els,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.1,
          delay: 0.25,
          ease: "power3.out",
        }
      );
    } else {
      gsap.to(els, { opacity: 0, duration: 0.45, ease: "power2.in" });
    }
  }, [active]);

  return (
    <div
      ref={wrapRef}
      aria-hidden={!active}
      className={`pointer-events-none absolute inset-0 z-25 flex flex-col items-center justify-between px-8 py-10 transition-opacity duration-700 sm:px-12 ${
        active ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      {/* Antique-gold corner L-brackets matching 04-mandala-gateway.jpg */}
      <span className="gw-reveal absolute left-6 top-6 h-5 w-5 border-l border-t border-[#d6ab62]/45" />
      <span className="gw-reveal absolute right-6 top-6 h-5 w-5 border-r border-t border-[#d6ab62]/45" />
      <span className="gw-reveal absolute bottom-6 left-6 h-5 w-5 border-b border-l border-[#d6ab62]/45" />
      <span className="gw-reveal absolute bottom-6 right-6 h-5 w-5 border-b border-r border-[#d6ab62]/45" />

      {/* Left & Right mid-edge antique-gold circle markers */}
      <span className="gw-reveal absolute left-5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[#d6ab62]/65" />
      <span className="gw-reveal absolute right-5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[#d6ab62]/65" />

      <div />

      {/* Delicate center golden astronomical reticle turning circularly with scroll */}
      <button
        type="button"
        tabIndex={active ? 0 : -1}
        onClick={() => {
          if (!active) return;
          khmerAudio.unlock();
          khmerAudio.playMandalaPortal();
          onPassThrough();
        }}
        onMouseEnter={() => active && khmerAudio.playHoverChime(1.2)}
        className={`gw-reveal group relative flex h-24 w-24 items-center justify-center rounded-full transition-opacity duration-500 ${
          active && mandalaProgress < 0.72 ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{
          opacity: active ? Math.max(0, 1 - mandalaProgress * 1.45) : 0,
        }}
        aria-label="Pass through the Mandala Gateway"
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full transition-transform duration-300 ease-out"
          style={{
            transform: `rotate(${(mandalaProgress * 180).toFixed(1)}deg) scale(${(1 + mandalaProgress * 0.42).toFixed(3)})`,
          }}
        >
          <circle
            cx="50"
            cy="50"
            r="34"
            fill="none"
            stroke="rgba(228, 190, 120, 0.22)"
            strokeWidth="0.7"
            strokeDasharray="2 4"
          />
          {/* Live circular golden progress arc as the user scrolls through the Mandala */}
          <circle
            cx="50"
            cy="50"
            r="34"
            fill="none"
            stroke="#f0cb82"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 34}
            strokeDashoffset={2 * Math.PI * 34 * (1 - mandalaProgress)}
            transform="rotate(-90 50 50)"
          />
          <circle
            cx="50"
            cy="50"
            r="24"
            fill="none"
            stroke="#e4be78"
            strokeWidth="0.9"
            opacity="0.72"
            className="transition-opacity duration-500 group-hover:opacity-100"
          />
          <line x1="50" y1="12" x2="50" y2="32" stroke="#e4be78" strokeWidth="0.85" opacity="0.75" />
          <line x1="50" y1="68" x2="50" y2="88" stroke="#e4be78" strokeWidth="0.85" opacity="0.75" />
          <line x1="12" y1="50" x2="32" y2="50" stroke="#e4be78" strokeWidth="0.85" opacity="0.75" />
          <line x1="68" y1="50" x2="88" y2="50" stroke="#e4be78" strokeWidth="0.85" opacity="0.75" />
          <circle cx="50" cy="50" r="2" fill="#f2d699" />
        </svg>
      </button>

      {/* Clean bottom serif caption matching 04-mandala-gateway.jpg */}
      <div
        className="gw-reveal flex flex-col items-center pb-1 text-center transition-opacity duration-500"
        style={{
          opacity: active ? Math.max(0, 1 - mandalaProgress * 1.4) : 0,
        }}
      >
        <p
          className={`text-[#d8b878]/92 ${
            lang === "km"
              ? "font-khmer text-[14px] tracking-normal sm:text-[15px]"
              : "font-display text-[11px] tracking-[0.26em] uppercase sm:text-[13px]"
          }`}
        >
          {t.caption}
        </p>
        <p
          className={`mt-1.5 text-[#d8be8f]/65 transition-opacity duration-500 ${
            lang === "km"
              ? "font-khmer text-[11.5px] tracking-normal"
              : "text-[9px] tracking-[0.3em] uppercase"
          }`}
          style={{ opacity: mandalaProgress < 0.08 ? 1 : 0 }}
        >
          {t.scrollHint}
        </p>
      </div>
    </div>
  );
}
