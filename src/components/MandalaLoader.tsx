"use client";

import React, { useEffect, useRef } from "react";
import { Language, UI_COPY } from "@/lib/i18n";

interface MandalaLoaderProps {
  progress: number; // 0 to 100
  isExiting: boolean;
  isHidden: boolean;
  lang: Language;
}

/**
 * 01 — Cinematic Loading Experience
 * Inspired by ancient Khmer astronomical rings, engraved bronze mandalas,
 * lotus geometry, and swirling weathered sandstone particles.
 */
export default function MandalaLoader({
  progress,
  isExiting,
  isHidden,
  lang,
}: MandalaLoaderProps) {
  const t = UI_COPY[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(progress);
  const exitingRef = useRef(isExiting);
  const [displayProgress, setDisplayProgress] = React.useState(0);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    exitingRef.current = isExiting;
  }, [isExiting]);

  // Smoothly interpolate displayed percentage so cached refreshes glide cleanly without jumping 0 -> 94 -> 100
  useEffect(() => {
    if (isHidden) return;
    let raf = 0;
    let current = 0;
    const tick = () => {
      const target = progressRef.current;
      const diff = target - current;
      current += diff * 0.14 + (diff > 0.2 ? 0.35 : 0);
      if (current > target) current = target;
      setDisplayProgress((prev) => {
        const rounded = Math.round(current);
        return prev === rounded ? prev : rounded;
      });
      if (current < 100 || !exitingRef.current) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isHidden]);

  useEffect(() => {
    if (isHidden) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // 900 sandstone grains assembling into an ancient Khmer circular mandala
    const grains = Array.from({ length: 900 }, (_, i) => {
      const ring = i % 4;
      const angle = (i / 900) * Math.PI * 2 * (3 + ring);
      const targetR = 68 + ring * 38 + (Math.random() - 0.5) * 14;
      const startR = Math.max(width, height) * (0.35 + Math.random() * 0.45);
      const startA = angle + (Math.random() - 0.5) * 1.4;
      return {
        angle,
        targetR,
        startR,
        startA,
        speed: (ring % 2 === 0 ? 1 : -1) * (0.002 + ring * 0.0012),
        size: 0.7 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.65,
        warmth: Math.random(),
      };
    });

    let time = 0;
    let exitFactor = 0;

    const render = () => {
      time += 0.016;
      const p = Math.min(1, progressRef.current / 100);
      if (exitingRef.current) {
        exitFactor = Math.min(1, exitFactor + 0.032);
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      // Subtle atmospheric upper-right amber halo
      const bgGrad = ctx.createRadialGradient(
        width * 0.85,
        height * 0.1,
        20,
        cx,
        cy,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, "rgba(214, 171, 98, 0.08)");
      bgGrad.addColorStop(0.5, "rgba(24, 19, 14, 0.15)");
      bgGrad.addColorStop(1, "rgba(7, 8, 7, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const easeP = 1 - Math.pow(1 - p, 3);

      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        g.angle += g.speed * (1 + exitFactor * 4);

        // Assemble inward during loading; converge swiftly to center on exit to feed the Hero Sovereign
        const assembledR = g.startR * (1 - easeP) + g.targetR * easeP;
        const r =
          exitFactor > 0
            ? assembledR * (1 - exitFactor * 0.88) + Math.sin(time * 5 + i) * exitFactor * 18
            : assembledR;
        const a = g.startA * (1 - easeP) + g.angle * easeP;

        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;

        const red = Math.round(175 + g.warmth * 55);
        const grn = Math.round(140 + g.warmth * 45);
        const blu = Math.round(88 + g.warmth * 30);
        const alpha = g.alpha * (0.35 + easeP * 0.65) * (1 - exitFactor * 0.85);

        ctx.fillStyle = `rgba(${red}, ${grn}, ${blu}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, g.size, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [isHidden]);

  if (isHidden) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090806] transition-opacity duration-[950ms] ease-out ${
        isExiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Dynamic converging sandstone dust canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Engraved ancient Khmer astronomical bronze rings (smoothly transition BOTH opacity and transform!) */}
      <div
        className={`relative flex h-[340px] w-[340px] items-center justify-center transition-all duration-[900ms] ease-out sm:h-[420px] sm:w-[420px] ${
          isExiting ? "scale-90 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bronzeGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e8c786" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#8c6b3b" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#d6ab62" stopOpacity="0.75" />
            </linearGradient>
          </defs>

          {/* Outer astronomical degree ring (slow clockwise) */}
          <g className="origin-center animate-[spin_42s_linear_infinite]">
            <circle
              cx="200"
              cy="200"
              r="182"
              fill="none"
              stroke="url(#bronzeGold)"
              strokeWidth="0.9"
              strokeDasharray="3 5"
              opacity="0.65"
            />
            <circle
              cx="200"
              cy="200"
              r="172"
              fill="none"
              stroke="url(#bronzeGold)"
              strokeWidth="0.6"
              opacity="0.45"
            />
            {Array.from({ length: 24 }).map((_, idx) => {
              const deg = idx * 15;
              return (
                <line
                  key={deg}
                  x1="200"
                  y1="18"
                  x2="200"
                  y2={idx % 3 === 0 ? "30" : "24"}
                  stroke="#d6ab62"
                  strokeWidth={idx % 3 === 0 ? "1.1" : "0.6"}
                  opacity="0.55"
                  transform={`rotate(${deg} 200 200)`}
                />
              );
            })}
          </g>

          {/* Middle Khmer lotus-petal mandala ring (counter-clockwise) */}
          <g className="origin-center animate-[spin_28s_linear_infinite_reverse]">
            <circle
              cx="200"
              cy="200"
              r="142"
              fill="none"
              stroke="url(#bronzeGold)"
              strokeWidth="1"
              opacity="0.7"
            />
            {Array.from({ length: 12 }).map((_, idx) => {
              const deg = idx * 30;
              return (
                <path
                  key={deg}
                  d="M200 58 Q210 74 200 84 Q190 74 200 58 Z"
                  fill="none"
                  stroke="#d6ab62"
                  strokeWidth="0.8"
                  opacity="0.65"
                  transform={`rotate(${deg} 200 200)`}
                />
              );
            })}
          </g>

          {/* Inner progress arc synchronized to actual asset preload */}
          <circle
            cx="200"
            cy="200"
            r="108"
            fill="none"
            stroke="rgba(214, 171, 98, 0.16)"
            strokeWidth="1"
          />
          <circle
            cx="200"
            cy="200"
            r="108"
            fill="none"
            stroke="#e4be78"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 108}
            strokeDashoffset={2 * Math.PI * 108 * (1 - displayProgress / 100)}
            transform="rotate(-90 200 200)"
          />

          {/* Innermost rotating compass */}
          <g className="origin-center animate-[spin_18s_linear_infinite]">
            <circle
              cx="200"
              cy="200"
              r="82"
              fill="none"
              stroke="rgba(214, 171, 98, 0.32)"
              strokeWidth="0.6"
              strokeDasharray="1 6"
            />
            <polygon
              points="200,118 205,128 200,134 195,128"
              fill="#d6ab62"
              opacity="0.8"
            />
            <polygon
              points="200,282 205,272 200,266 195,272"
              fill="#d6ab62"
              opacity="0.8"
            />
          </g>
        </svg>

        {/* Center emblem & synchronized loading percentage */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="font-khmer text-[14px] text-[#d6ab62]/90">
            ចក្រភពខ្មែរ
          </span>
          <span
            className={`mt-1 text-[17px] text-[#efe0c4] ${
              lang === "km" ? "font-khmer tracking-normal" : "font-display tracking-[0.38em]"
            }`}
          >
            {t.brand}
          </span>
          <div className="my-2.5 h-[1px] w-10 bg-gradient-to-r from-transparent via-[#d6ab62]/70 to-transparent" />
          <span className="font-display text-[22px] font-light tracking-[0.22em] text-[#e7c583] tabular-nums">
            {String(displayProgress).padStart(2, "0")}%
          </span>
        </div>
      </div>

      {/* Subdued caption below the mandala */}
      <p
        className={`mt-6 text-[#bfa989]/75 transition-opacity duration-700 ${
          lang === "km"
            ? "font-khmer text-[12px] tracking-normal"
            : "text-[10px] tracking-[0.34em] uppercase"
        } ${isExiting ? "opacity-0" : "opacity-100"}`}
      >
        {t.loaderCaption}
      </p>
    </div>
  );
}
