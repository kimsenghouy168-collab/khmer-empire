"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { HERO_PAINTINGS, HeroPainting } from "@/data/khmerData";
import { HeritageTabId } from "@/data/heritagePlatformData";
import { khmerAudio } from "@/lib/audioEngine";
import { Language, UI_COPY } from "@/lib/i18n";

interface HeroOverlayProps {
  visible: boolean;
  isLoaded: boolean;
  lang: Language;
  onEnterSanctuary: () => void;
  onOpenHub: (tab: HeritageTabId) => void;
}

export default function HeroOverlay({
  visible,
  isLoaded,
  lang,
  onEnterSanctuary,
  onOpenHub,
}: HeroOverlayProps) {
  const t = UI_COPY[lang];
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const titleWrapRef = useRef<HTMLDivElement | null>(null);
  const [hoveredPainting, setHoveredPainting] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;

    const target = { x: 0, y: 0 };
    const states = HERO_PAINTINGS.map(() => ({ x: 0, y: 0, rx: 0, ry: 0 }));

    const onMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const t = (now - start) * 0.001;

      HERO_PAINTINGS.forEach((p, idx) => {
        const el = frameRefs.current[idx];
        if (!el) return;

        const st = states[idx];
        const goalX = -target.x * (p.parallaxX * 0.55);
        const goalY = -target.y * (p.parallaxY * 0.55);
        // Subtle inward museum perspective matching 01-hero-sanctuary.jpg cleanly on all 4 sides
        const baseTiltY = p.side === "left" ? 12 : -12;
        const goalRY = baseTiltY + target.x * (p.rotateFactor * 0.5);
        const goalRX = -target.y * (Math.abs(p.rotateFactor) * 0.35);

        st.x += (goalX - st.x) * p.lerpSpeed;
        st.y += (goalY - st.y) * p.lerpSpeed;
        st.rx += (goalRX - st.rx) * p.lerpSpeed;
        st.ry += (goalRY - st.ry) * p.lerpSpeed;

        const floatY = Math.sin(t * 0.8 + p.floatPhase) * (p.floatAmp * 0.65);
        const floatX = Math.cos(t * 0.55 + p.floatPhase) * (p.floatAmp * 0.22);

        el.style.transform = `perspective(1200px) translate3d(${(st.x + floatX).toFixed(2)}px, ${(st.y + floatY).toFixed(2)}px, 0px) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg)`;
      });
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, [visible]);

  useEffect(() => {
    if (!isLoaded) return;

    const frames = frameRefs.current.filter(Boolean) as HTMLDivElement[];
    if (visible) {
      if (titleWrapRef.current) {
        gsap.fromTo(
          titleWrapRef.current.querySelectorAll(".hero-reveal"),
          { y: 18, opacity: 0, filter: "blur(5px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            stagger: 0.1,
            ease: "power3.out",
            delay: 0.18,
          }
        );
      }

      frames.forEach((el, idx) => {
        const isLeft = HERO_PAINTINGS[idx].side === "left";
        gsap.fromTo(
          el,
          { opacity: 0, x: isLeft ? -48 : 48 },
          {
            opacity: 1,
            x: 0,
            duration: 1.3,
            delay: 0.24 + idx * 0.09,
            ease: "power3.out",
          }
        );
      });
    } else {
      if (titleWrapRef.current) {
        gsap.to(titleWrapRef.current.querySelectorAll(".hero-reveal"), {
          y: -18,
          opacity: 0,
          duration: 0.65,
          ease: "power2.in",
        });
      }
      frames.forEach((el, idx) => {
        const isLeft = HERO_PAINTINGS[idx].side === "left";
        gsap.to(el, {
          opacity: 0,
          x: isLeft ? -90 : 90,
          duration: 0.8,
          ease: "power3.inOut",
        });
      });
    }
  }, [visible, isLoaded]);

  const handleCtaMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = ctaRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    gsap.to(btn, { x: dx, y: dy, duration: 0.35, ease: "power2.out" });
  };

  const handleCtaLeave = () => {
    const btn = ctaRef.current;
    if (!btn) return;
    gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
  };

  // Balanced responsive slots matching 01-hero-sanctuary.jpg across both widescreen & squarer viewports
  const getSlotClass = (p: HeroPainting) => {
    if (p.side === "left" && p.slot === "top") {
      return "left-[-2.2%] top-[16%] w-[20.5vw] max-w-[290px] min-w-[175px]";
    }
    if (p.side === "left" && p.slot === "bottom") {
      return "left-[-1.8%] bottom-[8%] w-[23vw] max-w-[325px] min-w-[190px]";
    }
    if (p.side === "right" && p.slot === "top") {
      return "right-[-2.2%] top-[16%] w-[20.5vw] max-w-[290px] min-w-[175px]";
    }
    return "right-[-1.8%] bottom-[8%] w-[23.5vw] max-w-[330px] min-w-[190px]";
  };

  return (
    <div
      aria-hidden={!visible}
      className={`absolute inset-0 transition-opacity duration-700 ${
        visible
          ? "visible pointer-events-none opacity-100"
          : "invisible pointer-events-none opacity-0"
      }`}
    >
      {/* Four Independent Interactive Sculpted Antique-Framed Khmer Paintings */}
      <div className="pointer-events-none absolute inset-0 z-[15] hidden md:block">
        {HERO_PAINTINGS.map((painting, idx) => {
          const isHovered = hoveredPainting === painting.id;
          return (
            <div
              key={painting.id}
              ref={(el) => {
                frameRefs.current[idx] = el;
              }}
              onMouseEnter={() => {
                if (!visible) return;
                setHoveredPainting(painting.id);
                khmerAudio.playHoverChime(0.95 + idx * 0.08);
              }}
              onMouseLeave={() => setHoveredPainting(null)}
              onClick={() => {
                if (!visible) return;
                khmerAudio.unlock();
                khmerAudio.playHoverChime(1.15);
                onOpenHub("decoder");
              }}
              className={`absolute cursor-pointer transition-[filter] duration-500 ${
                visible && isLoaded ? "pointer-events-auto" : "pointer-events-none"
              } ${getSlotClass(painting)}`}
              style={{ willChange: "transform, opacity", opacity: 0 }}
            >
              <div
                className={`khmer-frame group transition-all duration-700 ${
                  isHovered
                    ? "brightness-110 scale-[1.02]"
                    : "brightness-[0.92] saturate-[0.9]"
                }`}
              >
                {/* Sculpted Baroque/Kbach antique corner filigree ornaments */}
                <svg viewBox="0 0 32 32" className="pointer-events-none absolute left-1 top-1 h-5 w-5 text-[#e5c37e]/80" aria-hidden="true">
                  <path d="M2 24 L2 2 L24 2 M6 16 Q6 6 16 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="7" cy="7" r="1.6" fill="currentColor" />
                </svg>
                <svg viewBox="0 0 32 32" className="pointer-events-none absolute right-1 top-1 h-5 w-5 rotate-90 text-[#e5c37e]/80" aria-hidden="true">
                  <path d="M2 24 L2 2 L24 2 M6 16 Q6 6 16 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="7" cy="7" r="1.6" fill="currentColor" />
                </svg>
                <svg viewBox="0 0 32 32" className="pointer-events-none absolute bottom-1 left-1 h-5 w-5 -rotate-90 text-[#e5c37e]/80" aria-hidden="true">
                  <path d="M2 24 L2 2 L24 2 M6 16 Q6 6 16 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="7" cy="7" r="1.6" fill="currentColor" />
                </svg>
                <svg viewBox="0 0 32 32" className="pointer-events-none absolute bottom-1 right-1 h-5 w-5 rotate-180 text-[#e5c37e]/80" aria-hidden="true">
                  <path d="M2 24 L2 2 L24 2 M6 16 Q6 6 16 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="7" cy="7" r="1.6" fill="currentColor" />
                </svg>

                <div className="relative aspect-[1.28/1] w-full overflow-hidden bg-[#120e0a]">
                  <img
                    src={painting.image}
                    alt={painting.title}
                    className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-[#f0cb88]/15" />

                  <div
                    className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090806]/95 via-[#090806]/72 to-transparent p-3.5 transition-all duration-500 ${
                      isHovered
                        ? "translate-y-0 opacity-100"
                        : "translate-y-2 opacity-0"
                    }`}
                  >
                    <p className="font-khmer text-[11px] text-[#d6ab62]">
                      {painting.khmerTitle}
                    </p>
                    <p
                      className={`mt-0.5 text-[#f2e4ca] ${
                        lang === "km"
                          ? "font-khmer text-[12px]"
                          : "font-display text-[11px] tracking-[0.14em]"
                      }`}
                    >
                      {t.paintings[painting.id as keyof typeof t.paintings]?.title ?? painting.title}
                    </p>
                    <p
                      className={`mt-0.5 text-[10px] leading-snug text-[#bfa989]/85 ${
                        lang === "km" ? "font-khmer" : ""
                      }`}
                    >
                      {t.paintings[painting.id as keyof typeof t.paintings]?.era ?? painting.era}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Central Monumental Typography & Single Clean CTA */}
      <div
        ref={titleWrapRef}
        className="pointer-events-none relative z-25 flex h-full w-full flex-col items-center justify-between px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[84px] sm:pb-0 sm:pt-[98px]"
      >
        <div className="flex flex-col items-center text-center">
          <h1
            className={`hero-reveal font-normal leading-tight text-[#efe0c5] opacity-0 ${
              lang === "km"
                ? "font-khmer text-[clamp(2.6rem,5.2vw,4.9rem)] tracking-normal"
                : "font-display text-[clamp(2.8rem,5.6vw,5.3rem)] leading-none tracking-[0.12em]"
            }`}
            style={{
              textShadow: "0 10px 38px rgba(0, 0, 0, 0.78)",
            }}
          >
            {t.hero.title}
          </h1>
          <p
            className={`hero-reveal mt-3 text-[#d8c4a3]/85 opacity-0 ${
              lang === "km"
                ? "font-khmer text-[13px] tracking-normal sm:text-[14px]"
                : "text-[10px] tracking-[0.3em] uppercase sm:text-[11px]"
            }`}
          >
            {t.hero.subtitle}
          </p>
        </div>

        <div className="flex flex-col items-center">
          <button
            ref={ctaRef}
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={() => {
              if (!visible) return;
              khmerAudio.unlock();
              khmerAudio.playTransitionWhoosh(1);
              onEnterSanctuary();
            }}
            onMouseMove={handleCtaMove}
            onMouseEnter={() => visible && khmerAudio.playHoverChime(1.05)}
            onMouseLeave={handleCtaLeave}
            className={`hero-reveal group relative overflow-hidden border border-[#d6ab62]/50 bg-[#3a2f22]/60 px-7 py-2.5 text-[#f3e5cc] opacity-0 outline-none backdrop-blur-sm transition-colors duration-500 hover:border-[#ebd098] hover:bg-[#4a3b2a]/78 focus:outline-none ${
              lang === "km"
                ? "font-khmer text-[13px] tracking-normal"
                : "text-[11px] tracking-[0.22em] uppercase"
            } ${visible && isLoaded ? "pointer-events-auto" : "pointer-events-none"}`}
          >
            <span className="relative z-10">{t.hero.cta}</span>
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#d6ab62]/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </button>

          {/* 6 Interactive Platform Feature Quick-Launch Strip */}
          <div
            className={`hero-reveal mt-3 flex max-w-[94vw] flex-wrap items-center justify-center gap-1.5 opacity-0 sm:gap-2 ${
              visible && isLoaded ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {(
              [
                { id: "map", km: "ផែនទីចក្រភព", en: "Empire Map" },
                { id: "repatriation", km: "រតនសម្បត្តិវិលត្រឡប់", en: "Returning Home" },
                { id: "decoder", km: "អតីតកាល↔បច្ចុប្បន្ន", en: "Then vs. Now" },
                { id: "quiz", km: "ល្បងប្រាជ្ញា & កាត 9:16", en: "Quiz & Card" },
                { id: "equinox", km: "សមរាត្រី & ទេសចរណ៍", en: "Equinox & Visit" },
                { id: "historian", km: "សួរប្រវត្តិសាស្ត្រ", en: "Ask Historian" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                tabIndex={visible ? 0 : -1}
                onClick={() => {
                  khmerAudio.unlock();
                  khmerAudio.playHoverChime(1.12);
                  onOpenHub(pill.id);
                }}
                className={`rounded-full border border-[#d6ab62]/30 bg-[#15100a]/75 px-2.5 py-1 text-[#e6d1ab]/90 backdrop-blur-md transition-all hover:border-[#f0c97a] hover:bg-[#2a1f11]/90 hover:text-[#fff1d4] sm:px-3 ${
                  lang === "km"
                    ? "font-khmer text-[10.5px] sm:text-[11px]"
                    : "font-display text-[9px] tracking-[0.14em] uppercase"
                }`}
              >
                {lang === "km" ? pill.km : pill.en}
              </button>
            ))}
          </div>

          <div className="hero-reveal mt-2.5 flex flex-col items-center opacity-0">
            <span className="h-1.5 w-1.5 rounded-full bg-[#efe0c2] shadow-[0_0_8px_rgba(239,224,194,0.8)]" />
            <div className="h-5 w-[1px] bg-gradient-to-b from-[#d6ab62]/70 to-[#d6ab62]/15" />
          </div>
        </div>
      </div>
    </div>
  );
}
