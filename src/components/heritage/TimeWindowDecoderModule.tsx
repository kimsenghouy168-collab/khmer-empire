"use client";

import React, { useRef, useState } from "react";
import { Layers, ScanSearch, MoveHorizontal, Sparkles, Box } from "lucide-react";
import {
  BAS_RELIEF_SCENES,
  TIME_WINDOW_SCENES,
} from "@/data/heritagePlatformData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface TimeWindowDecoderModuleProps {
  lang: Language;
  onOpen3DMonument: (id: MonumentId) => void;
}

export default function TimeWindowDecoderModule({
  lang,
  onOpen3DMonument,
}: TimeWindowDecoderModuleProps) {
  const [subMode, setSubMode] = useState<"then-now" | "bas-relief">("then-now");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(52); // 0..100%
  const [reliefIdx, setReliefIdx] = useState(0);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);

  const sliderBoxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const isKm = lang === "km";
  const currentTimeScene = TIME_WINDOW_SCENES[sceneIdx];
  const currentRelief = BAS_RELIEF_SCENES[reliefIdx];
  const activeHotspot =
    currentRelief.hotspots[activeHotspotIdx] ?? currentRelief.hotspots[0];

  const updateSliderFromClientX = (clientX: number) => {
    const box = sliderBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Sub-Mode Toggle */}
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
              ? "០៣ — បង្អួចកាលវេលា (អតីតកាល ធៀបនឹងបច្ចុប្បន្ន) និងការអានចម្លាក់ថ្ម"
              : "03 — THEN VS. NOW TIME-WINDOW & BAS-RELIEF STORY DECODER"}
          </p>
          <h2
            className={`mt-1 text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[22px] font-medium sm:text-[26px]"
                : "font-display text-[22px] tracking-[0.1em] sm:text-[28px]"
            }`}
          >
            {subMode === "then-now"
              ? isKm
                ? "ទាញមើលភាពរុងរឿង ៩០០ ឆ្នាំមុន ធៀបនឹងបច្ចុប្បន្ន"
                : "Peel Back 900 Years of Sandstone History"
              : isKm
              ? "បកស្រាយរឿងរ៉ាវលាក់កំបាំងលើជញ្ជាំងចម្លាក់អង្គរ"
              : "Decode the Stories Carved in Stone"}
          </h2>
        </div>

        {/* Toggle Switcher */}
        <div className="inline-flex rounded-full border border-[#d6ab62]/30 bg-[#14100b] p-1">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.05);
              setSubMode("then-now");
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"
            } ${
              subMode === "then-now"
                ? "bg-[#2e2212] text-[#fff0cf] shadow"
                : "text-[#cbb89a]/70 hover:text-[#f2e2c4]"
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-[#e6be72]" />
            <span>{isKm ? "អតីតកាល ↔ បច្ចុប្បន្ន" : "Then vs. Now"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.12);
              setSubMode("bas-relief");
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"
            } ${
              subMode === "bas-relief"
                ? "bg-[#2e2212] text-[#fff0cf] shadow"
                : "text-[#cbb89a]/70 hover:text-[#f2e2c4]"
            }`}
          >
            <ScanSearch className="h-3.5 w-3.5 text-[#e6be72]" />
            <span>{isKm ? "អានរឿងចម្លាក់ថ្ម" : "Bas-Relief Decoder"}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODE A: INTERACTIVE BEFORE / AFTER TIME-WINDOW SLIDER             */}
      {/* ================================================================= */}
      {subMode === "then-now" ? (
        <div className="flex flex-col gap-4">
          {/* Monument Selector Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {TIME_WINDOW_SCENES.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.0 + i * 0.06);
                  setSceneIdx(i);
                  setSliderPos(52);
                }}
                className={`rounded-full border px-4 py-1.5 text-[12px] transition-all ${
                  isKm ? "font-khmer" : "font-display text-[10.5px] tracking-[0.16em] uppercase"
                } ${
                  sceneIdx === i
                    ? "border-[#f0c97a] bg-[#2c2011] text-[#fff0cf]"
                    : "border-[#d6ab62]/22 bg-[#14100b] text-[#cbb89a]/75 hover:border-[#d6ab62]/55"
                }`}
              >
                0{i + 1} · {sc.name[lang]}
              </button>
            ))}
          </div>

          {/* Interactive Comparison Viewport */}
          <div
            ref={sliderBoxRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              updateSliderFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateSliderFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            className="relative aspect-[16/10] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-[#d6ab62]/30 bg-[#0d0a07] sm:aspect-[16/9]"
          >
            {/* Base Layer: TODAY */}
            <img
              src={currentTimeScene.nowImage}
              alt={currentTimeScene.nowLabel[lang]}
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />

            {/* Clipped Layer: THEN (Living Golden Empire) */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={currentTimeScene.thenImage}
                alt={currentTimeScene.thenYear[lang]}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Corner Era Badges */}
            <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-[#f0c97a]/55 bg-[#1b1309]/85 px-3 py-1 backdrop-blur-md sm:left-4 sm:top-4">
              <span
                className={`text-[#ffdfa0] ${
                  isKm ? "font-khmer text-[11px]" : "font-display text-[10px] tracking-[0.16em]"
                }`}
              >
                {currentTimeScene.thenYear[lang]}
              </span>
            </div>
            <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#d6ab62]/35 bg-[#0e0b08]/85 px-3 py-1 backdrop-blur-md sm:right-4 sm:top-4">
              <span
                className={`text-[#e3d2b4] ${
                  isKm ? "font-khmer text-[11px]" : "font-display text-[10px] tracking-[0.16em]"
                }`}
              >
                {currentTimeScene.nowLabel[lang]}
              </span>
            </div>

            {/* Glowing Golden Divider Line & Handle */}
            <div
              className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] bg-gradient-to-b from-[#ffe2a3] via-[#d6ab62] to-[#ffe2a3] shadow-[0_0_16px_rgba(240,201,122,0.85)]"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#ffe2a3] bg-[#1a130b]/95 text-[#ffdfa0] shadow-xl">
                <MoveHorizontal className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Caption & Archaeological Notes */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="rounded-xl border border-[#d6ab62]/22 bg-[#16110b] p-4 md:col-span-6">
              <span className="text-[10px] tracking-[0.2em] text-[#f0c97a] uppercase">
                {currentTimeScene.thenYear[lang]}
              </span>
              <p
                className={`mt-1.5 text-[#ebd9ba] ${
                  isKm ? "font-khmer text-[13px] leading-[1.8]" : "text-[13px] leading-relaxed"
                }`}
              >
                {currentTimeScene.thenCaption[lang]}
              </p>
            </div>

            <div className="rounded-xl border border-[#d6ab62]/22 bg-[#16110b] p-4 md:col-span-6">
              <span className="text-[10px] tracking-[0.2em] text-[#cbb89a]/80 uppercase">
                {currentTimeScene.nowLabel[lang]}
              </span>
              <p
                className={`mt-1.5 text-[#d7c6a9] ${
                  isKm ? "font-khmer text-[13px] leading-[1.8]" : "text-[13px] leading-relaxed"
                }`}
              >
                {currentTimeScene.nowCaption[lang]}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#d6ab62]/20 bg-[#1a140c]/85 p-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              {currentTimeScene.facts.map((fact, idx) => (
                <p
                  key={idx}
                  className={`flex items-start gap-2 text-[#e0cfb0] ${
                    isKm ? "font-khmer text-[12.5px] leading-[1.7]" : "text-[12.5px]"
                  }`}
                >
                  <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
                  <span>{fact[lang]}</span>
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                khmerAudio.playMandalaPortal();
                onOpen3DMonument(currentTimeScene.id);
              }}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#e6be72]/65 bg-[#2c2011] px-4 py-2 text-[#fff0cf] transition-colors hover:bg-[#3a2a16] ${
                isKm ? "font-khmer text-[12px]" : "font-display text-[10px] tracking-[0.18em] uppercase"
              }`}
            >
              <Box className="h-3.5 w-3.5 text-[#f0c97a]" />
              <span>{isKm ? "មើលការសាងសង់ 3D" : "Watch 3D Build"}</span>
            </button>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* MODE B: INTERACTIVE BAS-RELIEF STORY DECODER                      */
        /* ================================================================= */
        <div className="flex flex-col gap-4">
          {/* Relief Tabs */}
          <div className="flex flex-wrap gap-2">
            {BAS_RELIEF_SCENES.map((rel, i) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.04 + i * 0.04);
                  setReliefIdx(i);
                  setActiveHotspotIdx(0);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-[11.5px] transition-all ${
                  isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.14em] uppercase"
                } ${
                  reliefIdx === i
                    ? "border-[#f0c97a] bg-[#2c2011] text-[#fff0cf]"
                    : "border-[#d6ab62]/22 bg-[#14100b] text-[#cbb89a]/75 hover:border-[#d6ab62]/55"
                }`}
              >
                {rel.title[lang].split(" (")[0]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Interactive Carving Canvas with Clickable Hotspots */}
            <div className="relative overflow-hidden rounded-2xl border border-[#d6ab62]/30 bg-[#0d0a07] lg:col-span-7">
              <img
                src={currentRelief.image}
                alt={currentRelief.title[lang]}
                className="h-[290px] w-full object-cover sm:h-[390px]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0a07]/85 via-transparent to-[#0d0a07]/30" />

              {currentRelief.hotspots.map((spot, idx) => {
                const isSelected = idx === activeHotspotIdx;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      khmerAudio.playHoverChime(1.15);
                      setActiveHotspotIdx(idx);
                    }}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 outline-none"
                    aria-label={spot.title[lang]}
                  >
                    <span
                      className={`absolute -inset-2 rounded-full border transition-all ${
                        isSelected
                          ? "animate-ping border-[#ffe19e] bg-[#f0c97a]/30"
                          : "border-[#f0c97a]/45 group-hover:scale-125"
                      }`}
                    />
                    <span
                      className={`relative flex h-7 w-7 items-center justify-center rounded-full border font-display text-[11px] font-bold shadow-lg transition-all ${
                        isSelected
                          ? "scale-110 border-[#fff1cc] bg-[#e6be72] text-[#171108]"
                          : "border-[#f0c97a]/80 bg-[#1a130b]/90 text-[#f5e3be]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </button>
                );
              })}

              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span
                  className={`rounded-full border border-[#d6ab62]/30 bg-[#120e09]/85 px-3 py-1 text-[#ebd7b3] backdrop-blur-sm ${
                    isKm ? "font-khmer text-[11px]" : "text-[10.5px]"
                  }`}
                >
                  {isKm ? "ចុចលើលេខនីមួយៗដើម្បីអានរឿង" : "Tap numbered markers to decode the relief"}
                </span>
              </div>
            </div>

            {/* Decoded Story Panel */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#d6ab62]/25 bg-[#15110c] p-4 sm:p-5 lg:col-span-5">
              <div>
                <p
                  className={`text-[#d6ab62]/90 ${
                    isKm ? "font-khmer text-[11.5px]" : "font-display text-[10px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {currentRelief.location[lang]}
                </p>
                <h3
                  className={`mt-1 text-[#f8ebcf] ${
                    isKm ? "font-khmer text-[19px] font-medium" : "font-display text-[18px]"
                  }`}
                >
                  {currentRelief.title[lang]}
                </h3>
                <p
                  className={`mt-2 text-[#cbb89a]/85 ${
                    isKm ? "font-khmer text-[12.5px] leading-[1.8]" : "text-[12.5px] leading-relaxed"
                  }`}
                >
                  {currentRelief.overview[lang]}
                </p>

                {/* Active Hotspot Decoded Card */}
                <div className="mt-4 rounded-xl border border-[#f0c97a]/45 bg-[#22190e] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e6be72] font-display text-[11px] font-bold text-[#171108]">
                      {activeHotspotIdx + 1}
                    </span>
                    <h4
                      className={`text-[#fff0cf] ${
                        isKm ? "font-khmer text-[14px] font-medium" : "font-display text-[13.5px]"
                      }`}
                    >
                      {activeHotspot.title[lang]}
                    </h4>
                  </div>
                  <p
                    className={`mt-2.5 text-[#ebd8b7] ${
                      isKm ? "font-khmer text-[13px] leading-[1.85]" : "text-[13px] leading-relaxed"
                    }`}
                  >
                    {activeHotspot.detail[lang]}
                  </p>
                </div>
              </div>

              {/* Hotspot Step Pills */}
              <div className="flex flex-wrap gap-1.5 border-t border-[#d6ab62]/15 pt-3">
                {currentRelief.hotspots.map((spot, idx) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      khmerAudio.playHoverChime(1.1);
                      setActiveHotspotIdx(idx);
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition-all ${
                      isKm ? "font-khmer" : ""
                    } ${
                      idx === activeHotspotIdx
                        ? "border-[#f0c97a] bg-[#2c2011] text-[#fff0cf]"
                        : "border-[#d6ab62]/20 text-[#cbb89a]/70 hover:border-[#d6ab62]/50"
                    }`}
                  >
                    {idx + 1}. {spot.title[lang].split(" (")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
