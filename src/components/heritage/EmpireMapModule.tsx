"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Compass,
  Play,
  Pause,
  MapPin,
  Route,
  HeartPulse,
  Sparkles,
  Box,
} from "lucide-react";
import {
  EMPIRE_ERAS,
  EMPIRE_SITES,
  EmpireSite,
  ROYAL_HIGHWAYS,
} from "@/data/heritagePlatformData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface EmpireMapModuleProps {
  lang: Language;
  onOpen3DMonument: (id: MonumentId) => void;
}

export default function EmpireMapModule({
  lang,
  onOpen3DMonument,
}: EmpireMapModuleProps) {
  const [eraIndex, setEraIndex] = useState(4); // Default to Peak 1181 CE Jayavarman VII so visitors immediately feel full imperial scale
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>("angkor-wat");
  const [showHighways, setShowHighways] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);

  const era = EMPIRE_ERAS[eraIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setEraIndex((prev) => (prev + 1) % EMPIRE_ERAS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const selectedSite: EmpireSite = useMemo(() => {
    return (
      EMPIRE_SITES.find((s) => s.id === selectedSiteId) ?? EMPIRE_SITES[0]
    );
  }, [selectedSiteId]);

  const activeSet = useMemo(() => new Set(era.activeSiteIds), [era]);
  const activeHighwaySet = useMemo(() => new Set(era.activeHighwayIds), [era]);

  // Representative 102-hospital constellation dots scattered along royal roads during Jayavarman VII's reign
  const hospitalNodes = useMemo(
    () => [
      { x: 382, y: 332 },
      { x: 356, y: 318 },
      { x: 316, y: 282 },
      { x: 296, y: 245 },
      { x: 438, y: 342 },
      { x: 462, y: 348 },
      { x: 488, y: 325 },
      { x: 498, y: 280 },
      { x: 528, y: 242 },
      { x: 488, y: 384 },
      { x: 454, y: 410 },
      { x: 422, y: 432 },
      { x: 384, y: 416 },
      { x: 536, y: 368 },
    ],
    []
  );

  const isKm = lang === "km";

  return (
    <div className="flex flex-col gap-5">
      {/* Top Header Strip */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#d6ab62]/18 pb-4 md:flex-row md:items-end">
        <div>
          <p
            className={`text-[#d6ab62]/90 ${
              isKm
                ? "font-khmer text-[12px]"
                : "font-display text-[10px] tracking-[0.3em] uppercase"
            }`}
          >
            {isKm
              ? "០១ — ផែនទីចក្រភពខ្មែរ និងខ្សែរាជវង្ស (គ.ស. ៨០២–១៤៣១)"
              : "01 — INTERACTIVE IMPERIAL ATLAS & DYNASTY TIMELINE (802–1431 CE)"}
          </p>
          <h2
            className={`mt-1 text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[22px] font-medium sm:text-[26px]"
                : "font-display text-[22px] tracking-[0.12em] sm:text-[28px]"
            }`}
          >
            {era.yearLabel[lang]} · {era.eraTitle[lang]}
          </h2>
          <p
            className={`mt-1 max-w-2xl text-[#cbb89a]/85 ${
              isKm ? "font-khmer text-[13px] leading-[1.8]" : "text-[13px] leading-relaxed"
            }`}
          >
            {era.summary[lang]}
          </p>
        </div>

        {/* Live Era Telemetry Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-[#d6ab62]/25 bg-[#1b150e]/85 px-3 py-2">
            <span className="block text-[9.5px] tracking-[0.16em] text-[#bfa782]/70 uppercase">
              {isKm ? "ព្រះមហាក្សត្រ" : "Sovereign"}
            </span>
            <span
              className={`mt-0.5 block text-[#f3dfba] ${
                isKm ? "font-khmer text-[12.5px]" : "font-display text-[12px]"
              }`}
            >
              {era.king[lang]}
            </span>
          </div>
          <div className="rounded-xl border border-[#d6ab62]/25 bg-[#1b150e]/85 px-3 py-2">
            <span className="block text-[9.5px] tracking-[0.16em] text-[#bfa782]/70 uppercase">
              {isKm ? "អរោគ្យសាលា / ធម្មសាលា" : "Hospitals / Rest Houses"}
            </span>
            <span className="mt-0.5 block font-display text-[13px] text-[#f0c97a] tabular-nums">
              {era.hospitalsCount} · {era.restHousesCount}
            </span>
          </div>
          <div className="rounded-xl border border-[#d6ab62]/25 bg-[#1b150e]/85 px-3 py-2">
            <span className="block text-[9.5px] tracking-[0.16em] text-[#bfa782]/70 uppercase">
              {isKm ? "ប្រជាជនអង្គរ" : "Population"}
            </span>
            <span
              className={`mt-0.5 block text-[#f3dfba] ${
                isKm ? "font-khmer text-[12.5px]" : "font-display text-[12px]"
              }`}
            >
              {era.estimatedPopulation[lang]}
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Grid: Interactive SVG Atlas + Site Inspector Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Interactive Topographic SVG Map */}
        <div className="relative overflow-hidden rounded-2xl border border-[#d6ab62]/25 bg-[#0e0b08] lg:col-span-8">
          {/* Layer Toggle Bar */}
          <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5 sm:left-4 sm:top-4">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.1);
                setShowHighways((v) => !v);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] backdrop-blur-md transition-all ${
                showHighways
                  ? "border-[#e6be72]/60 bg-[#2a1f12]/90 text-[#f5e3be]"
                  : "border-[#d6ab62]/20 bg-[#120e0a]/80 text-[#bfa989]/60"
              }`}
            >
              <Route className="h-3 w-3 text-[#e6be72]" />
              <span className={isKm ? "font-khmer" : "tracking-wider uppercase"}>
                {isKm ? "ផ្លូវរាជ្យបុរាណ" : "Royal Roads"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.15);
                setShowHospitals((v) => !v);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] backdrop-blur-md transition-all ${
                showHospitals
                  ? "border-[#6eb58c]/60 bg-[#15241b]/90 text-[#d8f3e3]"
                  : "border-[#d6ab62]/20 bg-[#120e0a]/80 text-[#bfa989]/60"
              }`}
            >
              <HeartPulse className="h-3 w-3 text-[#7ad19f]" />
              <span className={isKm ? "font-khmer" : "tracking-wider uppercase"}>
                {isKm ? "មន្ទីរពេទ្យ ១០២" : "102 Hospitals"}
              </span>
            </button>
          </div>

          {/* Compass Rose Watermark */}
          <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-[#d6ab62]/20 bg-[#120e0a]/75 px-2.5 py-1 text-[10px] text-[#d6ab62]/80">
            <Compass className="h-3.5 w-3.5" />
            <span className="font-display tracking-[0.18em]">N · 13.4°N 103.8°E</span>
          </div>

          <svg
            viewBox="0 0 800 600"
            className="h-[340px] w-full sm:h-[430px] lg:h-[470px]"
            role="img"
            aria-label="Interactive Khmer Empire Historical Territory Map"
          >
            <defs>
              <radialGradient id="mapBgGlow" cx="52%" cy="54%" r="60%">
                <stop offset="0%" stopColor="#261d12" />
                <stop offset="65%" stopColor="#120e0a" />
                <stop offset="100%" stopColor="#090705" />
              </radialGradient>
              <radialGradient id="empireFill" cx="50%" cy="52%" r="55%">
                <stop offset="0%" stopColor="#e8bd6b" stopOpacity="0.32" />
                <stop offset="68%" stopColor="#c99642" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#946828" stopOpacity="0.06" />
              </radialGradient>
              <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Map Ocean / Backdrop */}
            <rect width="800" height="600" fill="url(#mapBgGlow)" />

            {/* Subtle Lat/Lng Cartographic Grid */}
            {[120, 240, 360, 480].map((y) => (
              <line
                key={`gy-${y}`}
                x1="0"
                y1={y}
                x2="800"
                y2={y}
                stroke="rgba(214,171,98,0.06)"
                strokeDasharray="3 6"
              />
            ))}
            {[160, 320, 480, 640].map((x) => (
              <line
                key={`gx-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="600"
                stroke="rgba(214,171,98,0.06)"
                strokeDasharray="3 6"
              />
            ))}

            {/* Stylized Mainland Southeast Asia Landmass Silhouette */}
            <path
              d="M 110 40 L 660 40 L 735 230 L 718 390 L 615 535 L 520 555 L 445 505 L 365 512 L 295 455 L 250 485 L 222 575 L 175 565 L 188 430 L 118 320 Z"
              fill="#19140e"
              stroke="rgba(214,171,98,0.16)"
              strokeWidth="1.2"
            />

            {/* Modern Cambodia Subtle Reference Outline */}
            <path
              d="M 318 310 L 385 276 L 495 256 L 568 258 L 622 330 L 585 438 L 516 500 L 426 516 L 352 462 L 320 398 Z"
              fill="rgba(214,171,98,0.04)"
              stroke="rgba(214,171,98,0.28)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Mekong River & Tonle Sap Great Lake */}
            <path
              d="M 555 45 Q 570 155 566 235 Q 558 315 548 395 Q 536 455 524 510 Q 545 538 565 562"
              fill="none"
              stroke="rgba(116,162,175,0.34)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <ellipse
              cx="422"
              cy="402"
              rx="38"
              ry="16"
              transform="rotate(26 422 402)"
              fill="rgba(104,158,176,0.26)"
              stroke="rgba(138,194,212,0.42)"
              strokeWidth="1"
            />
            <text
              x="422"
              y="436"
              textAnchor="middle"
              fill="rgba(155,198,214,0.65)"
              fontSize="9.5"
              className={isKm ? "font-khmer" : "font-display"}
            >
              {isKm ? "បឹងទន្លេសាប" : "TONLE SAP"}
            </text>

            {/* Animated Expanding Khmer Empire Territory Polygon */}
            <path
              d={era.territoryPath}
              fill="url(#empireFill)"
              stroke="#e8bd6b"
              strokeWidth="1.8"
              strokeOpacity="0.72"
              filter="url(#goldGlow)"
              className="transition-all duration-700 ease-out"
            />

            {/* Subtle Regional Watermarks */}
            <text
              x="165"
              y="545"
              fill="rgba(214,171,98,0.22)"
              fontSize="10"
              letterSpacing="3"
              className="font-display"
            >
              GULF OF THAILAND
            </text>
            <text
              x="668"
              y="482"
              fill="rgba(214,171,98,0.2)"
              fontSize="10"
              letterSpacing="2.5"
              className="font-display"
            >
              EAST SEA
            </text>

            {/* Ancient Royal Highways */}
            {showHighways &&
              ROYAL_HIGHWAYS.map((hw) => {
                const isActive = activeHighwaySet.has(hw.id);
                return (
                  <g key={hw.id} opacity={isActive ? 1 : 0.14}>
                    <path
                      d={hw.path}
                      fill="none"
                      stroke="#f2cd82"
                      strokeWidth={isActive ? "2.2" : "1"}
                      strokeDasharray={isActive ? "6 4" : "2 6"}
                      className="transition-all duration-500"
                    />
                  </g>
                );
              })}

            {/* 102 Hospitals Constellation (Jayavarman VII era) */}
            {showHospitals &&
              era.hospitalsCount > 0 &&
              hospitalNodes.map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="3.2"
                    fill="#7ad19f"
                    fillOpacity="0.82"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="6.5"
                    fill="none"
                    stroke="#7ad19f"
                    strokeOpacity="0.35"
                    strokeWidth="0.9"
                  />
                </g>
              ))}

            {/* 12 Clickable Historical Temples & Royal Capitals */}
            {EMPIRE_SITES.map((site) => {
              const isActive = activeSet.has(site.id);
              const isSelected = site.id === selectedSite.id;
              const isCapital = site.category === "capital";

              return (
                <g
                  key={site.id}
                  onClick={() => {
                    khmerAudio.playHoverChime(1.18);
                    setSelectedSiteId(site.id);
                  }}
                  className="cursor-pointer transition-opacity duration-500"
                  opacity={isActive ? 1 : 0.3}
                >
                  {isSelected && (
                    <circle
                      cx={site.x}
                      cy={site.y}
                      r="17"
                      fill="rgba(240,201,122,0.16)"
                      stroke="#f2cd82"
                      strokeWidth="1.2"
                      className="animate-pulse"
                    />
                  )}
                  <circle
                    cx={site.x}
                    cy={site.y}
                    r={isSelected ? 7.5 : isCapital ? 6 : 4.6}
                    fill={isSelected ? "#f6d794" : isCapital ? "#d6ab62" : "#bfa16f"}
                    stroke="#120e09"
                    strokeWidth="1.6"
                  />
                  <text
                    x={site.x}
                    y={site.y - (isSelected ? 13 : 10)}
                    textAnchor="middle"
                    fill={isSelected ? "#fff0cf" : "#e3d1b2"}
                    fontSize={isSelected ? "11.5" : "9.8"}
                    fontWeight={isSelected ? "600" : "400"}
                    className={isKm ? "font-khmer" : "font-display"}
                    style={{ textShadow: "0 1px 4px rgba(0,0,0,0.95)" }}
                  >
                    {site.name[lang].split(" (")[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Bottom Interactive Dynasty Timeline Bar */}
          <div className="border-t border-[#d6ab62]/20 bg-[#120e0a]/95 px-3 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.05);
                  setIsPlaying((p) => !p);
                }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/50 bg-[#241b11] text-[#f4dfba] transition-colors hover:border-[#f0c97a]"
                aria-label={isPlaying ? "Pause era timeline" : "Play era timeline"}
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
              </button>

              <div className="grid flex-1 grid-cols-6 gap-1 sm:gap-2">
                {EMPIRE_ERAS.map((item, idx) => {
                  const active = idx === eraIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(0.95 + idx * 0.05);
                        setIsPlaying(false);
                        setEraIndex(idx);
                      }}
                      className={`group flex flex-col items-center rounded-lg border px-1 py-1.5 transition-all ${
                        active
                          ? "border-[#e6be72]/70 bg-[#2b2012] text-[#fff0d1]"
                          : "border-transparent bg-transparent text-[#bfa886]/65 hover:border-[#d6ab62]/25 hover:text-[#ebd8b7]"
                      }`}
                    >
                      <span className="font-display text-[11px] font-semibold tabular-nums sm:text-[12px]">
                        {item.year}
                      </span>
                      <span
                        className={`hidden max-w-full truncate text-[9.5px] opacity-80 sm:block ${
                          isKm ? "font-khmer" : ""
                        }`}
                      >
                        {item.capital[lang].split(" (")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Inspector: Selected Temple + Royal Highways Summary */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#d6ab62]/25 bg-[#14100b]/92 p-4 sm:p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ab62]/35 bg-[#22190f] px-2.5 py-0.5 text-[10px] text-[#e8c37a]">
                <MapPin className="h-3 w-3" />
                <span className={isKm ? "font-khmer" : "tracking-wider uppercase"}>
                  {selectedSite.region[lang]}
                </span>
              </span>
              {selectedSite.unesco && (
                <span className="rounded-full border border-[#7ad19f]/40 bg-[#14261c] px-2 py-0.5 font-display text-[9px] tracking-[0.16em] text-[#9de6bc]">
                  UNESCO
                </span>
              )}
            </div>

            <h3
              className={`mt-3 text-[#f8ebcf] ${
                isKm
                  ? "font-khmer text-[20px] font-medium"
                  : "font-display text-[20px] tracking-[0.08em]"
              }`}
            >
              {selectedSite.name[lang]}
            </h3>

            <p
              className={`mt-1 text-[#d6ab62]/90 ${
                isKm ? "font-khmer text-[12px]" : "font-display text-[11px] tracking-[0.14em]"
              }`}
            >
              {selectedSite.yearLabel[lang]} · {selectedSite.king[lang]}
            </p>

            <p
              className={`mt-3 text-[#d5c3a5]/90 ${
                isKm ? "font-khmer text-[13px] leading-[1.85]" : "text-[13px] leading-relaxed"
              }`}
            >
              {selectedSite.summary[lang]}
            </p>

            <div className="mt-4 rounded-xl border border-[#d6ab62]/20 bg-[#1c150d]/85 p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-[#e5be72] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span className={isKm ? "font-khmer tracking-normal text-[11px]" : ""}>
                  {isKm ? "ចំណុចអស្ចារ្យប្រវត្តិសាស្ត្រ" : "Archaeological Highlight"}
                </span>
              </p>
              <p
                className={`mt-1.5 text-[#ebd8b7] ${
                  isKm ? "font-khmer text-[12.5px] leading-[1.75]" : "text-[12.5px] leading-relaxed"
                }`}
              >
                {selectedSite.fact[lang]}
              </p>
            </div>

            {selectedSite.linkedMonumentId && (
              <button
                type="button"
                onClick={() => {
                  khmerAudio.playMandalaPortal();
                  onOpen3DMonument(selectedSite.linkedMonumentId!);
                }}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#e6be72]/70 bg-[#2c2011] px-4 py-2.5 text-[#fff0cf] shadow-lg transition-all hover:bg-[#3a2a16] ${
                  isKm
                    ? "font-khmer text-[12.5px]"
                    : "font-display text-[10.5px] tracking-[0.2em] uppercase"
                }`}
              >
                <Box className="h-4 w-4 text-[#f0c97a]" />
                <span>
                  {isKm
                    ? "ចូលទស្សនា 3D ការសាងសង់ប្រាសាទនេះ"
                    : "Launch 3D Construction Documentary"}
                </span>
              </button>
            )}
          </div>

          {/* Quick Jump Pills for All 12 Sites */}
          <div className="border-t border-[#d6ab62]/15 pt-3.5">
            <p
              className={`mb-2 text-[#bfa886]/75 ${
                isKm
                  ? "font-khmer text-[11px]"
                  : "text-[9.5px] tracking-[0.22em] uppercase"
              }`}
            >
              {isKm ? "ប្រាសាទ និងទីក្រុងសំខាន់ៗទាំង ១២" : "All 12 Imperial Landmarks"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EMPIRE_SITES.map((s) => {
                const isSel = s.id === selectedSite.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      khmerAudio.playHoverChime(1.08);
                      setSelectedSiteId(s.id);
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[10.5px] transition-all ${
                      isKm ? "font-khmer" : ""
                    } ${
                      isSel
                        ? "border-[#f0c97a] bg-[#2e2212] text-[#fff0cf]"
                        : "border-[#d6ab62]/20 bg-[#1a140d]/60 text-[#cbb798]/75 hover:border-[#d6ab62]/50 hover:text-[#f2e2c4]"
                    }`}
                  >
                    {s.name[lang].split(" (")[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
