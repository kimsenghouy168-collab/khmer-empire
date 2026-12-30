"use client";

import React, { useMemo, useState } from "react";
import { ShieldCheck, Globe2, Calendar, Landmark, Sparkles } from "lucide-react";
import {
  PHNOM_PENH_WORLD_COORDS,
  REPATRIATED_TREASURES,
  RepatriatedArtifact,
} from "@/data/heritagePlatformData";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface RepatriationGalleryModuleProps {
  lang: Language;
}

export default function RepatriationGalleryModule({
  lang,
}: RepatriationGalleryModuleProps) {
  const [filter, setFilter] = useState<"all" | "koh-ker" | "angkor-gold" | "sacred-deity">("all");
  const [selectedId, setSelectedId] = useState<string>(REPATRIATED_TREASURES[0].id);

  const isKm = lang === "km";

  const visibleItems = useMemo(() => {
    if (filter === "all") return REPATRIATED_TREASURES;
    return REPATRIATED_TREASURES.filter((item) => item.category === filter);
  }, [filter]);

  const selected: RepatriatedArtifact = useMemo(() => {
    return (
      REPATRIATED_TREASURES.find((i) => i.id === selectedId) ??
      REPATRIATED_TREASURES[0]
    );
  }, [selectedId]);

  const filters: { id: typeof filter; labelKm: string; labelEn: string }[] = [
    { id: "all", labelKm: "ទាំងអស់", labelEn: "All Returns" },
    { id: "koh-ker", labelKm: "ប្រាសាទកោះកេរ្តិ៍", labelEn: "Koh Ker" },
    { id: "angkor-gold", labelKm: "គ្រឿងមាសរាជវង្ស", labelEn: "Royal Gold" },
    { id: "sacred-deity", labelKm: "ព្រះពោធិសត្វ & ទេព", labelEn: "Sacred Deities" },
  ];

  // Build smooth curved homecoming SVG arc from foreign holding city -> Phnom Penh
  const buildArcPath = (fromX: number, fromY: number) => {
    const toX = PHNOM_PENH_WORLD_COORDS.x;
    const toY = PHNOM_PENH_WORLD_COORDS.y;
    const midX = (fromX + toX) / 2;
    const midY = Math.min(fromY, toY) - 62;
    return `M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header Banner + National Pride Stats */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#d6ab62]/18 pb-4 lg:flex-row lg:items-end">
        <div>
          <p
            className={`text-[#d6ab62]/90 ${
              isKm
                ? "font-khmer text-[12px]"
                : "font-display text-[10px] tracking-[0.3em] uppercase"
            }`}
          >
            {isKm
              ? "០២ — រតនសម្បត្តិខ្មែរវិលត្រឡប់មកមាតុភូមិ · យុត្តិធម៌វប្បធម៌"
              : "02 — RETURNING HOME · CAMBODIA'S REPATRIATED TREASURES"}
          </p>
          <h2
            className={`mt-1 text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[22px] font-medium sm:text-[26px]"
                : "font-display text-[22px] tracking-[0.1em] sm:text-[28px]"
            }`}
          >
            {isKm
              ? "ដំណើរវិលត្រឡប់នៃព្រលឹងបុព្វបុរសខ្មែរ"
              : "The Homecoming of Ancestral Khmer Masterworks"}
          </h2>
          <p
            className={`mt-1 max-w-2xl text-[#cbb89a]/85 ${
              isKm ? "font-khmer text-[13px] leading-[1.8]" : "text-[13px] leading-relaxed"
            }`}
          >
            {isKm
              ? "ក្រោយការបាត់បង់ក្នុងសម័យសង្គ្រាម កម្ពុជាបានទាមទាររតនសម្បត្តិបុរាណជាង ២.២០០ វត្ថុ ពីសារមន្ទីរ និងការប្រមូលផ្ដុំអន្តរជាតិ វិលត្រឡប់មកមាតុភូមិ និងផ្គុំភ្ជាប់នឹងជើងទម្រដើមវិញ។"
              : "After decades of wartime looting, over 2,200 priceless Khmer sandstone statues and royal gold treasures have returned from museums worldwide to the National Museum of Cambodia."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="rounded-xl border border-[#d6ab62]/30 bg-[#1c150c]/90 px-4 py-2.5">
            <span className="font-display text-[22px] font-semibold text-[#f2cd82]">
              2,200+
            </span>
            <span
              className={`block text-[#cbb798]/80 ${
                isKm ? "font-khmer text-[11px]" : "text-[10px] tracking-wider uppercase"
              }`}
            >
              {isKm ? "រតនសម្បត្តិវិលត្រឡប់ (១៩៩៦–បច្ចុប្បន្ន)" : "Artifacts Returned (1996–Present)"}
            </span>
          </div>
          <div className="rounded-xl border border-[#7ad19f]/30 bg-[#112018]/90 px-4 py-2.5">
            <span className="flex items-center gap-1.5 font-display text-[14px] font-semibold text-[#9de6bc]">
              <ShieldCheck className="h-4 w-4" />
              UNESCO · MCFA
            </span>
            <span
              className={`mt-1 block text-[#bfe3ce]/80 ${
                isKm ? "font-khmer text-[11px]" : "text-[10px] tracking-wider uppercase"
              }`}
            >
              {isKm ? "សារមន្ទីរជាតិភ្នំពេញ" : "National Museum, Phnom Penh"}
            </span>
          </div>
        </div>
      </div>

      {/* Global Journey Home Arc Map */}
      <div className="relative overflow-hidden rounded-2xl border border-[#d6ab62]/25 bg-[#0e0b08] p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-[#e8c37a]">
            <Globe2 className="h-4 w-4" />
            <span
              className={
                isKm
                  ? "font-khmer text-[12px]"
                  : "font-display text-[10.5px] tracking-[0.22em] uppercase"
              }
            >
              {isKm
                ? "ផ្លូវហោះហើរវិលត្រឡប់ពីពិភពលោក → រាជធានីភ្នំពេញ"
                : "GLOBAL REPATRIATION ARCS → PHNOM PENH"}
            </span>
          </span>
          <span
            className={`rounded-full border border-[#d6ab62]/30 bg-[#1b140d] px-2.5 py-0.5 text-[10.5px] text-[#f2deba] ${
              isKm ? "font-khmer" : ""
            }`}
          >
            {selected.fromCoords.city[lang]} → {isKm ? "ភ្នំពេញ" : "Phnom Penh"} ({selected.returnedYear})
          </span>
        </div>

        <svg
          viewBox="0 0 720 260"
          className="h-[180px] w-full sm:h-[225px]"
          role="img"
          aria-label="Global Repatriation Route Map to Cambodia"
        >
          <defs>
            <linearGradient id="arcGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d6ab62" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#ffe19e" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#7ad19f" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="720" height="260" fill="#0b0906" rx="12" />

          {/* Subtle stylized continent silhouettes (Americas, Europe/Africa, Asia, Oceania) */}
          <g fill="#1c160f" stroke="rgba(214,171,98,0.14)" strokeWidth="0.9">
            {/* North America */}
            <path d="M 65 55 L 225 45 L 245 105 L 195 148 L 135 142 L 88 106 Z" />
            {/* South America */}
            <path d="M 192 162 L 248 175 L 235 245 L 198 242 L 180 196 Z" />
            {/* Europe */}
            <path d="M 328 52 L 425 46 L 440 96 L 375 112 L 330 98 Z" />
            {/* Africa */}
            <path d="M 332 122 L 415 118 L 435 180 L 392 242 L 348 212 L 325 162 Z" />
            {/* Asia */}
            <path d="M 432 45 L 642 52 L 656 146 L 585 202 L 512 195 L 452 146 Z" />
            {/* Australia */}
            <path d="M 595 212 L 668 212 L 675 248 L 605 250 Z" />
          </g>

          {/* All Repatriation Arcs */}
          {REPATRIATED_TREASURES.map((item) => {
            const isSel = item.id === selected.id;
            const path = buildArcPath(item.fromCoords.x, item.fromCoords.y);
            return (
              <g
                key={item.id}
                onClick={() => {
                  khmerAudio.playHoverChime(1.12);
                  setSelectedId(item.id);
                }}
                className="cursor-pointer"
              >
                <path
                  d={path}
                  fill="none"
                  stroke={isSel ? "url(#arcGold)" : "rgba(214,171,98,0.22)"}
                  strokeWidth={isSel ? 2.6 : 1.1}
                  strokeDasharray={isSel ? "none" : "4 4"}
                />
                <circle
                  cx={item.fromCoords.x}
                  cy={item.fromCoords.y}
                  r={isSel ? 5.5 : 3.5}
                  fill={isSel ? "#ffe19e" : "#c79e54"}
                />
              </g>
            );
          })}

          {/* Phnom Penh Destination Beacon */}
          <circle
            cx={PHNOM_PENH_WORLD_COORDS.x}
            cy={PHNOM_PENH_WORLD_COORDS.y}
            r="14"
            fill="rgba(122,209,159,0.16)"
            stroke="#7ad19f"
            strokeWidth="1.2"
            className="animate-pulse"
          />
          <circle
            cx={PHNOM_PENH_WORLD_COORDS.x}
            cy={PHNOM_PENH_WORLD_COORDS.y}
            r="5"
            fill="#9de6bc"
          />
          <text
            x={PHNOM_PENH_WORLD_COORDS.x + 12}
            y={PHNOM_PENH_WORLD_COORDS.y + 4}
            fill="#d8f5e5"
            fontSize="11"
            fontWeight="600"
            className={isKm ? "font-khmer" : "font-display"}
          >
            {isKm ? "ភ្នំពេញ · កម្ពុជា" : "PHNOM PENH"}
          </text>
        </svg>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.06);
              setFilter(f.id);
              const nextMatch =
                f.id === "all"
                  ? REPATRIATED_TREASURES[0]
                  : REPATRIATED_TREASURES.find((i) => i.category === f.id);
              if (nextMatch) setSelectedId(nextMatch.id);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.18em] uppercase"
            } ${
              filter === f.id
                ? "border-[#f0c97a] bg-[#2c2011] text-[#fff0cf]"
                : "border-[#d6ab62]/22 bg-[#14100b] text-[#cbb89a]/75 hover:border-[#d6ab62]/55"
            }`}
          >
            {isKm ? f.labelKm : f.labelEn}
          </button>
        ))}
      </div>

      {/* Split Gallery Cards + Deep Provenance Dossier */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Artifact List */}
        <div className="flex flex-col gap-2.5 lg:col-span-5">
          {visibleItems.map((item) => {
            const active = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.1);
                  setSelectedId(item.id);
                }}
                className={`flex items-center gap-3.5 rounded-xl border p-3 text-left transition-all ${
                  active
                    ? "border-[#e6be72]/75 bg-[#231a10]"
                    : "border-[#d6ab62]/18 bg-[#130f0a]/80 hover:border-[#d6ab62]/45"
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title[lang]}
                  className="h-16 w-16 shrink-0 rounded-lg border border-[#d6ab62]/25 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#192c21] px-2 py-0.5 font-display text-[9.5px] text-[#9de6bc]">
                      {isKm ? `វិលត្រឡប់ ${item.returnedYear}` : `RETURNED ${item.returnedYear}`}
                    </span>
                    <span className="truncate text-[10px] text-[#bfa886]/70">
                      {item.fromCoords.city[lang]}
                    </span>
                  </div>
                  <h4
                    className={`mt-1 truncate text-[#f6e8cc] ${
                      isKm ? "font-khmer text-[13.5px] font-medium" : "font-display text-[13px]"
                    }`}
                  >
                    {item.title[lang]}
                  </h4>
                  <p
                    className={`truncate text-[#cbb89a]/75 ${
                      isKm ? "font-khmer text-[11.5px]" : "text-[11px]"
                    }`}
                  >
                    {item.originTemple[lang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Treasure Dossier */}
        <div className="overflow-hidden rounded-2xl border border-[#d6ab62]/25 bg-[#14100b] lg:col-span-7">
          <div className="relative h-56 w-full overflow-hidden sm:h-64">
            <img
              src={selected.image}
              alt={selected.title[lang]}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14100b] via-[#14100b]/35 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7ad19f]/50 bg-[#11241a]/90 px-3 py-1 text-[10.5px] text-[#a5ecc2]">
                <Calendar className="h-3 w-3" />
                <span className={isKm ? "font-khmer" : "font-display tracking-wider"}>
                  {isKm
                    ? `វិលត្រឡប់ដល់មាតុភូមិ ឆ្នាំ ${selected.returnedYear}`
                    : `RETURNED TO CAMBODIA · ${selected.returnedYear}`}
                </span>
              </span>
              <h3
                className={`mt-2 text-[#fff1d4] ${
                  isKm
                    ? "font-khmer text-[20px] font-medium sm:text-[22px]"
                    : "font-display text-[20px] tracking-[0.06em]"
                }`}
              >
                {selected.title[lang]}
              </h3>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {/* Provenance Chain */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-[#d6ab62]/18 bg-[#1b140d] p-3">
                <span className="block text-[9.5px] tracking-widest text-[#bfa886]/70 uppercase">
                  {isKm ? "ប្រភពប្រាសាទដើម" : "Origin Sanctuary"}
                </span>
                <span
                  className={`mt-1 block text-[#f3dfba] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px] font-medium"
                  }`}
                >
                  {selected.originTemple[lang]}
                </span>
              </div>
              <div className="rounded-xl border border-[#d6ab62]/18 bg-[#1b140d] p-3">
                <span className="block text-[9.5px] tracking-widest text-[#bfa886]/70 uppercase">
                  {isKm ? "ធ្លាប់រក្សាទុកនៅ" : "Held Abroad"}
                </span>
                <span
                  className={`mt-1 block text-[#f3dfba] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px] font-medium"
                  }`}
                >
                  {selected.heldAt[lang]}
                </span>
              </div>
              <div className="rounded-xl border border-[#d6ab62]/18 bg-[#1b140d] p-3">
                <span className="block text-[9.5px] tracking-widest text-[#bfa886]/70 uppercase">
                  {isKm ? "សម័យកាល & សម្ភារៈ" : "Era & Material"}
                </span>
                <span
                  className={`mt-1 block text-[#f3dfba] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px] font-medium"
                  }`}
                >
                  {selected.material[lang]}
                </span>
              </div>
            </div>

            <p
              className={`mt-4 text-[#d8c7aa]/90 ${
                isKm ? "font-khmer text-[13.5px] leading-[1.85]" : "text-[13.5px] leading-relaxed"
              }`}
            >
              {selected.story[lang]}
            </p>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#7ad19f]/25 bg-[#122119]/80 p-3.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#9de6bc]" />
              <div>
                <p
                  className={`text-[#a5ecc2] ${
                    isKm ? "font-khmer text-[11.5px] font-medium" : "text-[10.5px] font-semibold tracking-wider uppercase"
                  }`}
                >
                  {isKm ? "ការផ្គុំភ្ជាប់ និងការថែរក្សា" : "Reunification & Conservation"}
                </p>
                <p
                  className={`mt-1 text-[#d7ece0]/90 ${
                    isKm ? "font-khmer text-[12.5px] leading-[1.75]" : "text-[12.5px] leading-relaxed"
                  }`}
                >
                  {selected.reunificationNote[lang]}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-[11.5px] text-[#cbb89a]/70">
              <Landmark className="h-3.5 w-3.5 text-[#d6ab62]" />
              <span className={isKm ? "font-khmer" : ""}>
                {isKm
                  ? "ដាក់តាំងបង្ហាញជាសាធារណៈនៅសារមន្ទីរជាតិកម្ពុជា រាជធានីភ្នំពេញ"
                  : "Conserved for the public at the National Museum of Cambodia, Phnom Penh"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
