"use client";

import React, { useMemo, useState } from "react";
import { Sun, Compass, Clock, MapPin, Headphones, CheckCircle2, Sparkles } from "lucide-react";
import { VISITOR_ITINERARIES } from "@/data/heritagePlatformData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface EquinoxVisitorModuleProps {
  lang: Language;
  onOpen3DMonument: (id: MonumentId) => void;
}

const MONTH_NAMES_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const MONTH_NAMES_KM = [
  "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
  "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function dayOfYearToDateLabel(doy: number, isKm: boolean) {
  let rem = doy;
  for (let m = 0; m < 12; m++) {
    if (rem <= DAYS_IN_MONTH[m]) {
      return isKm ? `ថ្ងៃទី ${rem} ខែ${MONTH_NAMES_KM[m]}` : `${MONTH_NAMES_EN[m]} ${rem}`;
    }
    rem -= DAYS_IN_MONTH[m];
  }
  return isKm ? "ថ្ងៃទី ៣១ ខែធ្នូ" : "Dec 31";
}

export default function EquinoxVisitorModule({
  lang,
  onOpen3DMonument,
}: EquinoxVisitorModuleProps) {
  // Day 80 = March 21 (Spring Equinox!), Day 266 = Sept 23 (Autumn Equinox!)
  const [dayOfYear, setDayOfYear] = useState(80);
  const [minutesAfter530, setMinutesAfter530] = useState(44); // ~6:14 AM peak tower alignment
  const [routeIdx, setRouteIdx] = useState(0);

  const isKm = lang === "km";

  // Solar declination approximation (-23.44° to +23.44°)
  const solar = useMemo(() => {
    const declDeg = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 80));
    // Sunrise azimuth at Angkor Wat latitude (13.41° N): 90° - arcsin(sin(decl)/cos(13.41°))
    const latRad = (13.4125 * Math.PI) / 180;
    const declRad = (declDeg * Math.PI) / 180;
    const cosAz = Math.sin(declRad) / Math.cos(latRad);
    const azDeg = 90 - (Math.asin(Math.max(-1, Math.min(1, cosAz))) * 180) / Math.PI;

    // Horizontal sun position on our 800px Angkor Wat sky (center tower = x: 400 at az = 90°)
    // North (smaller azimuth, summer) shifts left; South (larger azimuth, winter) shifts right
    const sunX = 400 + (azDeg - 90) * 8.2;
    // Vertical sun elevation based on time slider (0..75 minutes after 5:30 AM)
    const elevation = Math.max(0, Math.min(1, minutesAfter530 / 70));
    const sunY = 232 - elevation * 150;

    const distFromCenter = Math.abs(azDeg - 90);
    const isEquinox = distFromCenter <= 1.8;
    const isPeakCrown = isEquinox && Math.abs(sunY - 122) < 22;

    const totalMin = 5 * 60 + 30 + minutesAfter530;
    const hh = Math.floor(totalMin / 60);
    const mm = String(totalMin % 60).padStart(2, "0");

    return {
      azDeg,
      declDeg,
      sunX,
      sunY,
      elevation,
      isEquinox,
      isPeakCrown,
      timeLabel: `0${hh}:${mm} AM`,
    };
  }, [dayOfYear, minutesAfter530]);

  const activeRoute = VISITOR_ITINERARIES[routeIdx];

  const presets = [
    { doy: 80, labelKm: "សមរាត្រីរដូវប្រាំង (២១ មីនា)", labelEn: "Spring Equinox (Mar 21)", eq: true },
    { doy: 172, labelKm: "សុរិយគតិរដូវវស្សា (២១ មិថុនា)", labelEn: "Summer Solstice (Jun 21)", eq: false },
    { doy: 266, labelKm: "សមរាត្រីរដូវវស្សា (២៣ កញ្ញា)", labelEn: "Autumn Equinox (Sep 23)", eq: true },
    { doy: 355, labelKm: "សុរិយគតិរដូវរងា (២១ ធ្នូ)", labelEn: "Winter Solstice (Dec 21)", eq: false },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="border-b border-[#d6ab62]/18 pb-4">
        <p
          className={`text-[#d6ab62]/90 ${
            isKm
              ? "font-khmer text-[12px]"
              : "font-display text-[10px] tracking-[0.3em] uppercase"
          }`}
        >
          {isKm
            ? "០៥ — ការគណនាព្រះអាទិត្យរះសមរាត្រី & មគ្គុទ្ទេសក៍ទេសចរណ៍សៀមរាប–កោះកេរ្តិ៍"
            : "05 — ANGKOR EQUINOX SUN SIMULATOR & SMART VISITOR COMPANION"}
        </p>
        <h2
          className={`mt-1 text-[#f6e8cc] ${
            isKm
              ? "font-khmer text-[22px] font-medium sm:text-[26px]"
              : "font-display text-[22px] tracking-[0.1em] sm:text-[28px]"
          }`}
        >
          {isKm
            ? "វិស្វកម្មតារាសាស្ត្រអង្គរវត្ត & ផែនការដំណើរទស្សនាពិតប្រាកដ"
            : "Astronomical Equinox Alignment & Field Trip Companion"}
        </h2>
      </div>

      {/* ================================================================= */}
      {/* PART A: INTERACTIVE ANGKOR WAT EQUINOX SUNRISE SIMULATOR          */}
      {/* ================================================================= */}
      <div className="overflow-hidden rounded-2xl border border-[#d6ab62]/28 bg-[#0e0b08]">
        {/* Interactive Sky & 5-Tower Silhouette SVG */}
        <div className="relative">
          <svg
            viewBox="0 0 800 320"
            className="h-[235px] w-full sm:h-[295px]"
            role="img"
            aria-label="Angkor Wat Equinox Sunrise Alignment Simulator"
          >
            <defs>
              <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={solar.elevation > 0.45 ? "#2e251c" : "#111014"}
                />
                <stop
                  offset="55%"
                  stopColor={solar.isEquinox ? "#6b4822" : "#4a3320"}
                />
                <stop
                  offset="100%"
                  stopColor={solar.isEquinox ? "#d49a4c" : "#9c6d38"}
                />
              </linearGradient>
              <radialGradient id="sunAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff7d6" stopOpacity="1" />
                <stop offset="28%" stopColor="#ffd782" stopOpacity="0.88" />
                <stop offset="65%" stopColor="#e59d3c" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#e59d3c" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="waterReflect" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#261c12" />
                <stop offset="100%" stopColor="#090705" />
              </linearGradient>
            </defs>

            {/* Sky */}
            <rect width="800" height="238" fill="url(#dawnSky)" />

            {/* Subtle Sacred East Axis Guide Line */}
            <line
              x1="400"
              y1="20"
              x2="400"
              y2="238"
              stroke={solar.isEquinox ? "rgba(255,226,154,0.55)" : "rgba(214,171,98,0.16)"}
              strokeDasharray="4 4"
            />
            <text
              x="408"
              y="34"
              fill={solar.isEquinox ? "#ffe4a3" : "rgba(214,171,98,0.45)"}
              fontSize="10"
              className="font-display"
            >
              90.0° DUE EAST AXIS
            </text>

            {/* Animated Sun & Corona */}
            <circle cx={solar.sunX} cy={solar.sunY} r={solar.isPeakCrown ? 98 : 74} fill="url(#sunAura)" />
            <circle
              cx={solar.sunX}
              cy={solar.sunY}
              r={solar.isPeakCrown ? 22 : 18}
              fill="#fff7d9"
            />

            {/* Equinox Alignment Halo Ring when centered on 65m spire */}
            {solar.isPeakCrown && (
              <circle
                cx="400"
                cy="122"
                r="38"
                fill="none"
                stroke="#ffe6a8"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                className="animate-pulse"
              />
            )}

            {/* Angkor Wat Iconic 5-Lotus-Tower Silhouette */}
            <g fill="#0c0906">
              {/* Base gallery wall */}
              <rect x="115" y="202" width="570" height="36" />
              <rect x="180" y="186" width="440" height="20" />
              <rect x="260" y="172" width="280" height="18" />

              {/* Outer Far Left Tower */}
              <path d="M 218 202 L 228 164 L 236 146 L 244 164 L 254 202 Z" />
              {/* Inner Left Tower */}
              <path d="M 294 188 L 306 148 L 316 128 L 326 148 L 338 188 Z" />
              {/* CENTRAL 65m LOTUS TOWER (Apex at x: 400, y: 108) */}
              <path d="M 368 186 L 380 144 L 392 118 L 400 104 L 408 118 L 420 144 L 432 186 Z" />
              {/* Inner Right Tower */}
              <path d="M 462 188 L 474 148 L 484 128 L 494 148 L 506 188 Z" />
              {/* Outer Far Right Tower */}
              <path d="M 546 202 L 556 164 L 564 146 L 572 164 L 582 202 Z" />
            </g>

            {/* Lotus Reflection Pond (Foreground Water) */}
            <rect x="0" y="238" width="800" height="82" fill="url(#waterReflect)" />
            {/* Shimmering Golden Reflection of Sun on Pond */}
            <ellipse
              cx={solar.sunX}
              cy="275"
              rx={solar.isPeakCrown ? 46 : 28}
              ry="14"
              fill="#f2c46d"
              fillOpacity={0.22 + solar.elevation * 0.25}
            />
            <line
              x1={solar.sunX - 38}
              y1="258"
              x2={solar.sunX + 38}
              y2="258"
              stroke="#ffe2a3"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <line
              x1={solar.sunX - 24}
              y1="286"
              x2={solar.sunX + 24}
              y2="286"
              stroke="#ffe2a3"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
          </svg>

          {/* Live Status Badge */}
          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] backdrop-blur-md ${
                solar.isEquinox
                  ? "border-[#ffe19e] bg-[#36240c]/90 text-[#fff1cc]"
                  : "border-[#d6ab62]/35 bg-[#14100b]/85 text-[#dfd0b3]"
              }`}
            >
              <Sun className="h-3.5 w-3.5 text-[#f6cd7a]" />
              <span className={isKm ? "font-khmer" : "font-display tracking-wider"}>
                {dayOfYearToDateLabel(dayOfYear, isKm)} · {solar.timeLabel}
              </span>
            </span>

            {solar.isEquinox && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#7ad19f]/65 bg-[#12291c]/90 px-3 py-1 text-[11px] text-[#a7f0c7] backdrop-blur-md">
                <Sparkles className="h-3 w-3" />
                <span className={isKm ? "font-khmer" : "font-display tracking-wider uppercase"}>
                  {isKm ? "ព្រះអាទិត្យរះចំកំពូលប្រាង្គកណ្តាល!" : "EXACT EQUINOX ALIGNMENT!"}
                </span>
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute right-3 top-3 hidden rounded-full border border-[#d6ab62]/30 bg-[#120e09]/80 px-3 py-1 font-display text-[10.5px] text-[#e6be72] sm:flex sm:items-center sm:gap-1.5">
            <Compass className="h-3.5 w-3.5" />
            <span>AZIMUTH {solar.azDeg.toFixed(1)}°</span>
          </div>
        </div>

        {/* Sliders & Seasonal Presets */}
        <div className="border-t border-[#d6ab62]/20 bg-[#14100b] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-[11.5px] text-[#e8d5b4]">
                <span className={isKm ? "font-khmer" : "font-display text-[10.5px] tracking-widest uppercase"}>
                  {isKm ? "កាលបរិច្ឆេទប្រចាំឆ្នាំ" : "Date of Year"}
                </span>
                <span className={`text-[#f0c97a] ${isKm ? "font-khmer" : "font-display"}`}>
                  {dayOfYearToDateLabel(dayOfYear, isKm)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={365}
                value={dayOfYear}
                onChange={(e) => setDayOfYear(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#e6be72]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11.5px] text-[#e8d5b4]">
                <span className={isKm ? "font-khmer" : "font-display text-[10.5px] tracking-widest uppercase"}>
                  {isKm ? "ម៉ោងព្រះអាទិត្យរះ" : "Sunrise Time"}
                </span>
                <span className="font-display text-[#f0c97a]">{solar.timeLabel}</span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                value={minutesAfter530}
                onChange={(e) => setMinutesAfter530(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#e6be72]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.doy}
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(p.eq ? 1.2 : 1.04);
                  setDayOfYear(p.doy);
                  setMinutesAfter530(44);
                }}
                className={`rounded-full border px-3 py-1 text-[11px] transition-all ${
                  isKm ? "font-khmer" : "font-display text-[10px] tracking-wider"
                } ${
                  Math.abs(dayOfYear - p.doy) <= 2
                    ? "border-[#f0c97a] bg-[#2e2211] text-[#fff0cf]"
                    : "border-[#d6ab62]/22 bg-[#1a140d] text-[#cbb89a]/80 hover:border-[#d6ab62]/55"
                }`}
              >
                {p.eq ? "✦ " : ""}
                {isKm ? p.labelKm : p.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* PART B: SMART SIEM REAP & KOH KER VISITOR COMPANION               */}
      {/* ================================================================= */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h3
            className={`text-[#f6e8cc] ${
              isKm ? "font-khmer text-[18px] font-medium" : "font-display text-[17px] tracking-[0.12em] uppercase"
            }`}
          >
            {isKm ? "ផ្លូវទស្សនាប្រាសាទឆ្លាតវៃ និងសំឡេងមគ្គុទ្ទេសក៍" : "Smart Angkor & Koh Ker Itineraries"}
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {VISITOR_ITINERARIES.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.06 + i * 0.04);
                  setRouteIdx(i);
                }}
                className={`rounded-full border px-3 py-1 text-[11px] transition-all ${
                  isKm ? "font-khmer" : "font-display text-[10px] tracking-wider uppercase"
                } ${
                  routeIdx === i
                    ? "border-[#f0c97a] bg-[#2c2011] text-[#fff0cf]"
                    : "border-[#d6ab62]/22 bg-[#14100b] text-[#cbb89a]/75 hover:border-[#d6ab62]/55"
                }`}
              >
                {r.badge[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Active Itinerary Timeline */}
          <div className="rounded-2xl border border-[#d6ab62]/25 bg-[#14100b] p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d6ab62]/15 pb-3">
              <div>
                <h4
                  className={`text-[#fff1d4] ${
                    isKm ? "font-khmer text-[17px] font-medium" : "font-display text-[16px]"
                  }`}
                >
                  {activeRoute.title[lang]}
                </h4>
                <p
                  className={`mt-0.5 text-[#cbb89a]/80 ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px]"
                  }`}
                >
                  {activeRoute.bestFor[lang]}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11.5px] text-[#e6be72]">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span className={isKm ? "font-khmer" : ""}>{activeRoute.duration[lang]}</span>
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className={isKm ? "font-khmer" : ""}>{activeRoute.distance[lang]}</span>
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-3.5">
              {activeRoute.stops.map((stop, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#d6ab62]/18 bg-[#1b150d] p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <span
                      className={`inline-block rounded-full bg-[#2a1f10] px-2.5 py-0.5 text-[10.5px] text-[#f0c97a] ${
                        isKm ? "font-khmer" : "font-display tracking-wider"
                      }`}
                    >
                      {stop.time[lang]}
                    </span>
                    <h5
                      className={`text-[#f6e8cc] ${
                        isKm ? "font-khmer text-[14px] font-medium" : "font-display text-[14px]"
                      }`}
                    >
                      {stop.place[lang]}
                    </h5>
                    <p
                      className={`text-[#d0bea0]/85 ${
                        isKm ? "font-khmer text-[12.5px] leading-[1.75]" : "text-[12.5px] leading-relaxed"
                      }`}
                    >
                      {stop.tip[lang]}
                    </p>
                  </div>

                  {stop.linkedMonumentId && (
                    <button
                      type="button"
                      onClick={() => {
                        khmerAudio.playMandalaPortal();
                        onOpen3DMonument(stop.linkedMonumentId!);
                      }}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e6be72]/60 bg-[#2a1f10] px-3.5 py-2 text-[#ffefc9] transition-colors hover:bg-[#3a2a16] ${
                        isKm ? "font-khmer text-[11.5px]" : "font-display text-[10px] tracking-wider uppercase"
                      }`}
                    >
                      <Headphones className="h-3.5 w-3.5 text-[#f0c97a]" />
                      <span>{isKm ? "ស្ដាប់សំឡេង & 3D" : "Audio & 3D Guide"}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Practical Angkor Pass & Etiquette Card */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#d6ab62]/25 bg-[#15110c] p-5 lg:col-span-4">
            <div>
              <p
                className={`text-[#e6be72] ${
                  isKm ? "font-khmer text-[13px] font-medium" : "font-display text-[11px] tracking-[0.2em] uppercase"
                }`}
              >
                {isKm ? "ព័ត៌មានសំខាន់មុនទៅទស្សនា" : "ESSENTIAL VISITOR CHECKLIST"}
              </p>

              <ul className="mt-3 space-y-2.5">
                {[
                  {
                    km: "ប្រជាពលរដ្ឋខ្មែរ៖ ចូលទស្សនាប្រាសាទអង្គរ និងកោះកេរ្តិ៍ដោយឥតគិតថ្លៃ។",
                    en: "Cambodian citizens enjoy free entry to Angkor & Koh Ker sanctuaries.",
                  },
                  {
                    km: "ភ្ញៀវបរទេស៖ អាចទិញសំបុត្រអនឡាញតាមកម្មវិធីផ្លូវការ Angkor Pass (1ថ្ងៃ $37 · 3ថ្ងៃ $62 · 7ថ្ងៃ $72)។",
                    en: "International visitors can skip queues via the official Angkor Pass app (1-day $37 · 3-day $62 · 7-day $72).",
                  },
                  {
                    km: "សម្លៀកបំពាក់សមរម្យ៖ គ្របស្មា និងជង្គង់ ជាពិសេសពេលឡើងប្រាង្គកណ្តាលបាកាននៃអង្គរវត្ត។",
                    en: "Temple Code of Conduct: cover shoulders & knees, especially for Angkor Wat's Bakan upper tower.",
                  },
                  {
                    km: "ជៀសវាងកំដៅខ្លាំង៖ ទស្សនាពីម៉ោង ៥:៣០–១០:៣០ ព្រឹក និង ២:៣០–៥:៣០ ល្ងាច យកទឹក និងឆ័ត្រ។",
                    en: "Beat tropical heat: explore 5:30–10:30 AM & 2:30–5:30 PM; bring water and breathable linen.",
                  },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-[#d8c7aa]/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7ad19f]" />
                    <span
                      className={
                        isKm ? "font-khmer text-[12.5px] leading-[1.75]" : "text-[12.5px] leading-relaxed"
                      }
                    >
                      {item[lang]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#d6ab62]/20 bg-[#1d160e] p-3.5 text-center">
              <p
                className={`text-[#f0c97a] ${
                  isKm ? "font-khmer text-[12px]" : "font-display text-[10.5px] tracking-wider uppercase"
                }`}
              >
                {isKm ? "គន្លឹះប្រើប្រាស់ពេលនៅប្រាសាទផ្ទាល់" : "PRO TIP ON SITE"}
              </p>
              <p
                className={`mt-1 text-[#d4c2a4] ${
                  isKm ? "font-khmer text-[12px] leading-[1.7]" : "text-[12px]"
                }`}
              >
                {isKm
                  ? "ពាក់កាស ហើយចុចប៊ូតុង «ស្ដាប់សំឡេង & 3D» ដើម្បីស្ដាប់ប្រវត្តិសាងសង់ជាភាសាខ្មែរដ៏ច្បាស់ពេលដើរក្នុងប្រាសាទ!"
                  : "Put on headphones and launch any 3D Construction Documentary for immersive on-site Khmer or English narration."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
