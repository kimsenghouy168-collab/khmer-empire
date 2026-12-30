"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";
import {
  EQUINOX_PRESETS,
  FIELD_PRACTICAL_NOTES,
  VISITOR_EXPEDITIONS,
} from "@/data/equinoxVisitorData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface EquinoxCompanionModalProps {
  open: boolean;
  lang: Language;
  onToggleLang: () => void;
  onOpen3DMonument: (id: MonumentId) => void;
  onClose: () => void;
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_KM = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function formatDateFromDoy(doy: number, isKm: boolean) {
  let rem = doy;
  for (let m = 0; m < 12; m++) {
    if (rem <= DAYS_IN_MONTH[m]) {
      return isKm ? `ថ្ងៃទី ${rem} ខែ${MONTHS_KM[m]}` : `${MONTHS_EN[m]} ${rem}`;
    }
    rem -= DAYS_IN_MONTH[m];
  }
  return isKm ? "ថ្ងៃទី ៣១ ខែធ្នូ" : "Dec 31";
}

// Verified exact central 65m lotus spire apex in public/assets/temples/angkor-wat.jpg (1920x1200)
const APEX_X_PCT = 0.5354;
const APEX_Y_PCT = 0.1467;

export default function EquinoxCompanionModal({
  open,
  lang,
  onToggleLang,
  onOpen3DMonument,
  onClose,
}: EquinoxCompanionModalProps) {
  const [dayOfYear, setDayOfYear] = useState(80); // March 21 Spring Equinox
  const [dawnMinutes, setDawnMinutes] = useState(40); // Minutes after 5:30 AM -> 6:10 AM apex crown
  const [playingDawn, setPlayingDawn] = useState(false);
  const [routeIdx, setRouteIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const foregroundCutoutRef = useRef<HTMLCanvasElement | null>(null);
  const [cutoutReady, setCutoutReady] = useState(false);

  const isKm = lang === "km";
  const activeRoute = VISITOR_EXPEDITIONS[routeIdx] ?? VISITOR_EXPEDITIONS[0];

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Smooth Dawn Time-Lapse Animation
  useEffect(() => {
    if (!open || !playingDawn) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setDawnMinutes((prev) => {
        const next = prev + dt * 11;
        return next > 72 ? 4 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, playingDawn]);

  // Build crisp sky-masked foreground cutout from real 2K angkor-wat.jpg once on open
  useEffect(() => {
    if (!open || foregroundCutoutRef.current) return;
    let cancelled = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const W = 1280;
      const H = 800;
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const ctx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, W, H);
      const imgData = ctx.getImageData(0, 0, W, H);
      const d = imgData.data;

      // Softly key out the blue daylight sky in the upper 54% of the photograph so our live astronomical dawn sky + sun glow physically BEHIND the real stone towers!
      const skyCutoffY = Math.floor(H * 0.56);
      for (let y = 0; y < skyCutoffY; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];

          const blueDominance = b - Math.max(r, g * 0.94);
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const isCloud = luma > 186 && b >= r - 6 && b > 178;

          if (blueDominance > 14 && b > 120) {
            const fade = Math.min(1, (blueDominance - 14) / 26);
            d[i + 3] = Math.round(255 * (1 - fade));
          } else if (isCloud) {
            const fade = Math.min(1, (luma - 186) / 30);
            d[i + 3] = Math.round(255 * (1 - fade));
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      foregroundCutoutRef.current = off;
      setCutoutReady(true);
    };
    img.src = "/assets/temples/angkor-wat.jpg";

    return () => {
      cancelled = true;
    };
  }, [open]);

  // Real Solar Declination & Azimuth Math for Angkor Wat (13.4125° N, 103.8670° E)
  const solar = useMemo(() => {
    const declDeg = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 80));
    const latRad = (13.4125 * Math.PI) / 180;
    const declRad = (declDeg * Math.PI) / 180;
    const sinAzShift = Math.max(-1, Math.min(1, Math.sin(declRad) / Math.cos(latRad)));
    const azDeg = 90 - (Math.asin(sinAzShift) * 180) / Math.PI;

    // Map azimuth (66°..114°) horizontally across Angkor Wat's 5-tower skyline, anchored at APEX_X_PCT for 90.0°
    const sunXPct = APEX_X_PCT + ((azDeg - 90) / 24.5) * 0.27;
    // Map dawnMinutes (0..72 -> 5:30 AM..6:42 AM) vertically: at ~40 min (6:10 AM) sun crowns APEX_Y_PCT (14.67%)!
    const normElev = Math.max(0, Math.min(1, dawnMinutes / 72));
    const sunYPct = 0.44 - normElev * 0.51;

    const azOffset = Math.abs(azDeg - 90);
    const isEquinox = azOffset <= 1.6;
    const isApexCrown = isEquinox && Math.abs(sunYPct - (APEX_Y_PCT - 0.01)) < 0.055;

    const totalMin = Math.round(5 * 60 + 30 + dawnMinutes);
    const hh = Math.floor(totalMin / 60);
    const mm = String(totalMin % 60).padStart(2, "0");

    return {
      azDeg,
      declDeg,
      sunXPct,
      sunYPct,
      normElev,
      isEquinox,
      isApexCrown,
      timeStr: `0${hh}:${mm} AM`,
    };
  }, [dayOfYear, dawnMinutes]);

  // Render Live Physically-Toned Astronomical Dawn Composite onto Canvas
  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1280;
    const H = 800;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const sunX = solar.sunXPct * W;
    const sunY = solar.sunYPct * H;
    const elev = solar.normElev;

    // 1. Physically-Inspired Twilight -> Golden Sunrise Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    if (elev < 0.35) {
      sky.addColorStop(0, "#09090d");
      sky.addColorStop(0.52, "#1c1514");
      sky.addColorStop(1, "#5c391e");
    } else {
      sky.addColorStop(0, "#14110f");
      sky.addColorStop(0.45, "#3a2717");
      sky.addColorStop(0.78, "#8c5b2b");
      sky.addColorStop(1, "#d9a252");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2. Broad Atmospheric Dawn Scattering Bloom Centered on Rising Sun
    const scatter = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, W * 0.44);
    scatter.addColorStop(0, "rgba(255, 244, 210, 0.92)");
    scatter.addColorStop(0.14, "rgba(248, 204, 122, 0.68)");
    scatter.addColorStop(0.38, "rgba(205, 134, 58, 0.28)");
    scatter.addColorStop(1, "rgba(18, 12, 8, 0)");
    ctx.fillStyle = scatter;
    ctx.fillRect(0, 0, W, H * 0.65);

    // 3. Subtle Volumetric Sun Rays Radiating Behind Angkor Wat
    ctx.save();
    ctx.translate(sunX, sunY);
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12 + elev * 0.2;
      ctx.rotate((Math.PI * 2) / 12);
      const ray = ctx.createLinearGradient(0, 0, 0, -H * 0.55);
      ray.addColorStop(0, `rgba(255, 232, 175, ${solar.isApexCrown ? 0.16 : 0.08})`);
      ray.addColorStop(1, "rgba(255, 220, 150, 0)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-34, -H * 0.55);
      ctx.lineTo(34, -H * 0.55);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      void ang;
    }
    ctx.restore();

    // 4. Solar Disc Behind the Towers
    ctx.beginPath();
    ctx.arc(sunX, sunY, solar.isApexCrown ? 28 : 23, 0, Math.PI * 2);
    ctx.fillStyle = "#fff9e6";
    ctx.fill();

    // 5. Real 2K Angkor Wat Photograph Foreground (Backlit Dawn Tonal Grade!)
    const fg = foregroundCutoutRef.current;
    if (fg) {
      ctx.save();
      // Silhouetted backlit temple tone at pre-dawn -> warm golden dawn sandstone as sun rises!
      const bright = 0.42 + elev * 0.34;
      ctx.filter = `sepia(0.36) contrast(1.12) brightness(${bright.toFixed(2)})`;
      ctx.drawImage(fg, 0, 0, W, H);
      ctx.restore();
    }

    // 6. Soft Golden Sun Flare Peeking Over Spire Rim (when sun crowns the apex)
    if (solar.isApexCrown) {
      const crown = ctx.createRadialGradient(
        APEX_X_PCT * W,
        APEX_Y_PCT * H,
        4,
        APEX_X_PCT * W,
        APEX_Y_PCT * H,
        115
      );
      crown.addColorStop(0, "rgba(255, 249, 225, 0.72)");
      crown.addColorStop(0.32, "rgba(246, 206, 126, 0.32)");
      crown.addColorStop(1, "rgba(246, 206, 126, 0)");
      ctx.fillStyle = crown;
      ctx.fillRect(0, 0, W, H * 0.5);
    }

    // 7. Dynamic Shimmering Golden Reflection in the Real Lotus Pond (y = 66%..98%)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pondGrad = ctx.createRadialGradient(sunX, H * 0.86, 8, sunX, H * 0.86, 170);
    pondGrad.addColorStop(0, `rgba(248, 206, 122, ${(0.24 + elev * 0.22).toFixed(2)})`);
    pondGrad.addColorStop(0.5, `rgba(214, 152, 68, ${(0.1 + elev * 0.1).toFixed(2)})`);
    pondGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pondGrad;
    ctx.fillRect(0, H * 0.64, W, H * 0.36);

    // Fine water shimmer lines
    for (let r = 0; r < 9; r++) {
      const ry = H * (0.72 + r * 0.028);
      const rw = 24 + r * 11;
      ctx.strokeStyle = `rgba(255, 232, 178, ${(0.34 - r * 0.028).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sunX - rw, ry);
      ctx.lineTo(sunX + rw, ry);
      ctx.stroke();
    }
    ctx.restore();

    // 8. Precision Museum Astronomical Degree Reticle & Due-East Axis Line
    const axisX = APEX_X_PCT * W;
    ctx.save();
    ctx.strokeStyle = solar.isEquinox
      ? "rgba(246, 212, 138, 0.52)"
      : "rgba(214, 171, 98, 0.22)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(axisX, 34);
    ctx.lineTo(axisX, APEX_Y_PCT * H - 10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Horizon azimuth ruler ticks at top
    ctx.strokeStyle = "rgba(214, 171, 98, 0.28)";
    ctx.fillStyle = "rgba(232, 206, 158, 0.65)";
    ctx.font = '500 11px "Cinzel", Georgia, serif';
    ctx.textAlign = "center";
    const degMarks = [70, 80, 90, 100, 110];
    degMarks.forEach((deg) => {
      const tx = (APEX_X_PCT + ((deg - 90) / 24.5) * 0.27) * W;
      ctx.beginPath();
      ctx.moveTo(tx, 14);
      ctx.lineTo(tx, deg === 90 ? 28 : 22);
      ctx.stroke();
      ctx.fillText(deg === 90 ? "90° E" : `${deg}°`, tx, 42);
    });

    // Live azimuth pointer diamond on top scale
    ctx.fillStyle = "#f2cd82";
    ctx.beginPath();
    ctx.moveTo(sunX, 12);
    ctx.lineTo(sunX + 5, 19);
    ctx.lineTo(sunX, 26);
    ctx.lineTo(sunX - 5, 19);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [open, solar, cutoutReady]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Angkor Equinox Astronomical Simulator & Visitor Companion"
    >
      <div className="relative flex h-full w-full overflow-hidden">
        {/* LEFT / MAIN: REAL-PHOTOGRAPH ASTRONOMICAL EQUINOX PLANETARIUM */}
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#090806] px-3 pb-24 pt-16 sm:px-7 md:pb-8 md:pr-[445px] lg:pr-[475px]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_72%_70%_at_42%_48%,#1e170f_0%,#080706_88%)]" />

          {/* Framed Real-Time Dawn Canvas + Controls */}
          <div className="relative z-10 flex w-full max-w-[920px] flex-col overflow-hidden rounded-xl border border-[#d6ab62]/28 bg-[#0c0a07] shadow-[0_32px_90px_rgba(0,0,0,0.88)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090806]">
              <canvas
                ref={canvasRef}
                className="h-full w-full object-cover"
              />

              {/* Subtle Live Telemetry Overlay */}
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 sm:bottom-4 sm:left-4 sm:right-4">
                <div className="rounded-full border border-[#d6ab62]/40 bg-[#0e0b07]/86 px-3.5 py-1 backdrop-blur-md">
                  <span
                    className={`text-[#f6e6c6] ${
                      isKm ? "font-khmer text-[11.5px]" : "font-display text-[10.5px] tracking-[0.16em]"
                    }`}
                  >
                    {formatDateFromDoy(dayOfYear, isKm)} · {solar.timeStr}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {solar.isEquinox && (
                    <span className="rounded-full border border-[#f2cd82]/80 bg-[#2b1e0e]/92 px-3.5 py-1 text-[#fff2d4] backdrop-blur-md">
                      <span
                        className={
                          isKm
                            ? "font-khmer text-[11px]"
                            : "font-display text-[9.5px] tracking-[0.2em] uppercase"
                        }
                      >
                        {isKm ? "សមរាត្រី · ព្រះអាទិត្យរះចំកំពូលប្រាង្គ" : "EQUINOX · EXACT SPIRE ALIGNMENT"}
                      </span>
                    </span>
                  )}
                  <span className="hidden rounded-full border border-[#d6ab62]/30 bg-[#0e0b07]/86 px-3 py-1 font-display text-[10px] tracking-[0.18em] text-[#e6be72] backdrop-blur-md sm:inline">
                    AZ {solar.azDeg.toFixed(1)}°
                  </span>
                </div>
              </div>
            </div>

            {/* Astronomical Date & Dawn Sliders */}
            <div className="border-t border-[#d6ab62]/20 bg-[#110d09] p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-baseline justify-between text-[11.5px]">
                    <span
                      className={`text-[#cbb89a] ${
                        isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.2em] uppercase"
                      }`}
                    >
                      {isKm ? "កាលបរិច្ឆេទប្រចាំឆ្នាំ" : "SOLAR CALENDAR"}
                    </span>
                    <span className={`text-[#f2cd82] ${isKm ? "font-khmer" : "font-display text-[11px]"}`}>
                      {formatDateFromDoy(dayOfYear, isKm)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={365}
                    value={dayOfYear}
                    onChange={(e) => setDayOfYear(Number(e.target.value))}
                    className="mt-2 h-1 w-full cursor-pointer accent-[#e6be72]"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-[11.5px]">
                    <span
                      className={`text-[#cbb89a] ${
                        isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.2em] uppercase"
                      }`}
                    >
                      {isKm ? "ម៉ោងព្រះអាទិត្យរះ" : "DAWN ELEVATION"}
                    </span>
                    <span className="font-display text-[11px] text-[#f2cd82] tabular-nums">
                      {solar.timeStr}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.08);
                        setPlayingDawn((p) => !p);
                      }}
                      aria-label={playingDawn ? "Pause dawn timelapse" : "Play dawn timelapse"}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/45 bg-[#1d150c] text-[#f4e2be] transition-colors hover:border-[#f2cd82]"
                    >
                      {playingDawn ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3 translate-x-[1px]" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={72}
                      value={Math.round(dawnMinutes)}
                      onChange={(e) => {
                        setPlayingDawn(false);
                        setDawnMinutes(Number(e.target.value));
                      }}
                      className="h-1 w-full cursor-pointer accent-[#e6be72]"
                    />
                  </div>
                </div>
              </div>

              {/* 4 Seasonal Presets (Zero Clutter, Pure Typography) */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {EQUINOX_PRESETS.map((preset) => {
                  const isActive = Math.abs(dayOfYear - preset.dayOfYear) <= 2;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(preset.isEquinox ? 1.18 : 1.04);
                        setPlayingDawn(false);
                        setDayOfYear(preset.dayOfYear);
                        setDawnMinutes(40);
                      }}
                      className={`rounded-full border px-3 py-1 text-[11px] transition-all ${
                        isActive
                          ? "border-[#f2cd82] bg-[#2a1f10] text-[#fff2d4]"
                          : "border-[#d6ab62]/22 bg-[#16110b] text-[#cbb89a]/80 hover:border-[#d6ab62]/55 hover:text-[#f5e7ce]"
                      }`}
                    >
                      <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.14em] uppercase"}>
                        {preset.label[lang]} · {preset.dateShort[lang]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* TOP FLOATING HEADER BAR */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-7 sm:py-5">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#d6ab62]/28 bg-[#0f0c08]/88 px-4 py-2 backdrop-blur-md">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e6be72]" />
            <div className="flex items-baseline gap-2.5">
              <h2
                className={`text-[#f6e8cc] ${
                  isKm
                    ? "font-khmer text-[13.5px] font-medium sm:text-[15.5px]"
                    : "font-display text-[11.5px] tracking-[0.2em] uppercase sm:text-[13px]"
                }`}
              >
                {isKm ? "សមរាត្រីអង្គរ & មគ្គុទ្ទេសក៍ទស្សនា" : "EQUINOX & FIELD GUIDE"}
              </h2>
              <span className="hidden font-display text-[10px] tracking-[0.18em] text-[#d6ab62]/80 sm:inline">
                13.4125° N · 103.8670° E
              </span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.1);
                onToggleLang();
              }}
              className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/30 bg-[#0f0c08]/88 px-2.5 py-1.5 text-[10.5px] backdrop-blur-md transition-colors hover:border-[#f0c97a]"
            >
              <span className={`font-khmer ${isKm ? "font-medium text-[#fff0cf]" : "text-[#bfa886]/50"}`}>
                ខ្មែរ
              </span>
              <span className="text-[#d6ab62]/35">|</span>
              <span className={`font-display ${!isKm ? "font-medium text-[#fff0cf]" : "text-[#bfa886]/50"}`}>
                EN
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(0.92);
                onClose();
              }}
              aria-label="Close Equinox & Field Guide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 text-[#f4e2be] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* RIGHT EDITORIAL VISITOR COMPANION DRAWER */}
        <aside
          className={`pointer-events-auto absolute bottom-0 right-0 z-20 flex max-h-[60dvh] w-full flex-col border-t border-[#d6ab62]/25 bg-[#0c0a07]/96 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:bottom-5 md:right-5 md:top-[76px] md:max-h-none md:w-[420px] md:rounded-2xl md:border lg:w-[450px] ${
            drawerOpen
              ? "translate-y-0 md:translate-x-0"
              : "translate-y-[calc(100%-52px)] md:translate-x-[calc(100%+24px)] md:translate-y-0"
          }`}
        >
          {/* Desktop Collapse Handle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? "Collapse field guide" : "Expand field guide"}
            className="hidden h-10 w-7 items-center justify-center rounded-l-lg border border-r-0 border-[#d6ab62]/30 bg-[#0f0c08]/90 text-[#e6be72] md:absolute md:-left-7 md:top-10 md:flex"
          >
            {drawerOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          {/* Mobile Handle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="flex shrink-0 items-center justify-between border-b border-[#d6ab62]/15 px-4 py-3 md:hidden"
          >
            <span className={`truncate pr-3 text-[#f6e8cc] ${isKm ? "font-khmer text-[13px]" : "font-display text-[12.5px]"}`}>
              {isKm ? "ផែនការដំណើរទស្សនាអង្គរ & កោះកេរ្តិ៍" : "Siem Reap & Koh Ker Field Guide"}
            </span>
            <span className="shrink-0 text-[11px] text-[#d6ab62]">
              {drawerOpen ? (isKm ? "បិទចុះ ↓" : "Hide ↓") : isKm ? "មើលផ្លូវទស្សនា ↑" : "Routes ↑"}
            </span>
          </button>

          <div className="museum-scroll flex-1 touch-auto overflow-y-auto p-5 sm:p-6">
            <p
              className={`text-[#d6ab62] ${
                isKm ? "font-khmer text-[11.5px]" : "font-display text-[10px] tracking-[0.24em] uppercase"
              }`}
            >
              {isKm ? "មគ្គុទ្ទេសក៍ទេសចរណ៍ពិតប្រាកដ" : "CURATED SIEM REAP & KOH KER ROUTES"}
            </p>

            {/* 3 Route Selector Tabs */}
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {VISITOR_EXPEDITIONS.map((route, idx) => {
                const active = idx === routeIdx;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => {
                      khmerAudio.playHoverChime(1.06 + idx * 0.04);
                      setRouteIdx(idx);
                    }}
                    className={`rounded-lg border px-2 py-2 text-center transition-all ${
                      active
                        ? "border-[#e6be72] bg-[#261c0f] text-[#fff2d4]"
                        : "border-[#d6ab62]/18 bg-[#120e09] text-[#bfa886]/80 hover:border-[#d6ab62]/45"
                    }`}
                  >
                    <span className="block font-display text-[9px] tracking-[0.14em] text-[#d6ab62]">
                      {route.code.split(" ·")[0]}
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-[11px] ${
                        isKm ? "font-khmer" : "font-display text-[9.5px]"
                      }`}
                    >
                      {idx === 0
                        ? isKm
                          ? "វង់តូច"
                          : "Small"
                        : idx === 1
                        ? isKm
                          ? "កោះកេរ្តិ៍"
                          : "Koh Ker"
                        : isKm
                        ? "វង់ធំ"
                        : "Grand"}
                    </span>
                  </button>
                );
              })}
            </div>

            <h3
              className={`mt-4 text-[#faf0dc] ${
                isKm
                  ? "font-khmer text-[18.5px] font-medium leading-snug"
                  : "font-display text-[18px] leading-snug tracking-[0.04em]"
              }`}
            >
              {activeRoute.title[lang]}
            </h3>
            <p
              className={`mt-1 text-[#bfa886] ${
                isKm ? "font-khmer text-[12px]" : "text-[12px]"
              }`}
            >
              {activeRoute.duration[lang]} · {activeRoute.distance[lang]}
            </p>
            <p
              className={`mt-2 text-[#d6c4a4]/85 ${
                isKm ? "font-khmer text-[12.5px] leading-[1.75]" : "font-editorial text-[16px] italic"
              }`}
            >
              {activeRoute.focus[lang]}
            </p>

            <div className="my-4 h-[1px] w-full bg-gradient-to-r from-[#d6ab62]/35 via-[#d6ab62]/12 to-transparent" />

            {/* Chronological Route Stops */}
            <ol className="relative ml-1.5 space-y-4 border-l border-[#d6ab62]/25 pl-4">
              {activeRoute.stops.map((stop, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#e6be72] bg-[#16110b]" />
                  <span
                    className={`text-[#e6be72] ${
                      isKm ? "font-khmer text-[11.5px]" : "font-display text-[10.5px] tracking-[0.16em]"
                    }`}
                  >
                    {stop.time[lang]}
                  </span>
                  <h4
                    className={`mt-0.5 text-[#f6e8cc] ${
                      isKm ? "font-khmer text-[14px] font-medium" : "font-display text-[14px]"
                    }`}
                  >
                    {stop.place[lang]}
                  </h4>
                  <p
                    className={`mt-1 text-[#d4c2a3]/88 ${
                      isKm ? "font-khmer text-[12.5px] leading-[1.8]" : "text-[12.5px] leading-relaxed"
                    }`}
                  >
                    {stop.guidance[lang]}
                  </p>

                  {stop.linkedMonumentId && (
                    <button
                      type="button"
                      onClick={() => {
                        khmerAudio.playMandalaPortal();
                        onClose();
                        onOpen3DMonument(stop.linkedMonumentId!);
                      }}
                      className={`mt-2.5 inline-flex items-center border border-[#d6ab62]/55 bg-[#22190e] px-3.5 py-1.5 text-[#fff1d4] transition-colors hover:border-[#f2cd82] hover:bg-[#312312] ${
                        isKm
                          ? "font-khmer text-[11.5px]"
                          : "font-display text-[9.5px] tracking-[0.18em] uppercase"
                      }`}
                    >
                      {isKm ? "ស្ដាប់សំឡេង & 3D ការសាងសង់" : "Launch Audio & 3D Guide"}
                    </button>
                  )}
                </li>
              ))}
            </ol>

            {/* Practical Field Notes (Angkor Pass, Etiquette, Free Entry for Cambodians) */}
            <div className="mt-6 border-t border-[#d6ab62]/15 pt-4">
              <p
                className={`mb-3 text-[#d6ab62] ${
                  isKm ? "font-khmer text-[11.5px]" : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                }`}
              >
                {isKm ? "ព័ត៌មានសំខាន់មុនធ្វើដំណើរ" : "ESSENTIAL FIELD NOTES"}
              </p>
              <ul className="space-y-2.5">
                {FIELD_PRACTICAL_NOTES.map((note, idx) => (
                  <li
                    key={idx}
                    className={`border-l border-[#d6ab62]/35 pl-3 text-[#d0bea0]/88 ${
                      isKm ? "font-khmer text-[12px] leading-[1.8]" : "text-[12px] leading-relaxed"
                    }`}
                  >
                    {note[lang]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
