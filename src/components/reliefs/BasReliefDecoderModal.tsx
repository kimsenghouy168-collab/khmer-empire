"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, Plus, Minus } from "lucide-react";
import { RELIEF_PLATES, ReliefPlate } from "@/data/basReliefData";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface BasReliefDecoderModalProps {
  open: boolean;
  initialPlateId?: ReliefPlate["id"];
  lang: Language;
  onToggleLang: () => void;
  onClose: () => void;
}

export default function BasReliefDecoderModal({
  open,
  initialPlateId = "ocean-of-milk",
  lang,
  onToggleLang,
  onClose,
}: BasReliefDecoderModalProps) {
  const [plateId, setPlateId] = useState<ReliefPlate["id"]>(initialPlateId);
  const [hotspotIdx, setHotspotIdx] = useState<number | null>(null); // null = Full Plate overview
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 }); // percentage offsets (-50..50)
  const [drawerOpen, setDrawerOpen] = useState(true);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const isKm = lang === "km";

  // Sync initial plate when opened via Hero painting click
  useEffect(() => {
    if (!open) return;
    setPlateId(initialPlateId);
    setHotspotIdx(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setDrawerOpen(true);
  }, [open, initialPlateId]);

  const plate = useMemo(
    () => RELIEF_PLATES.find((p) => p.id === plateId) ?? RELIEF_PLATES[0],
    [plateId]
  );

  const activeHotspot =
    hotspotIdx !== null ? plate.hotspots[hotspotIdx] ?? null : null;

  const clampPan = useCallback((x: number, y: number, z: number) => {
    if (z <= 1.02) return { x: 0, y: 0 };
    const maxShift = ((z - 1) / (2 * z)) * 100;
    return {
      x: Math.max(-maxShift, Math.min(maxShift, x)),
      y: Math.max(-maxShift, Math.min(maxShift, y)),
    };
  }, []);

  /** Smoothly glide & zoom the optical viewport directly onto a carved detail */
  const focusHotspot = useCallback(
    (idx: number | null) => {
      khmerAudio.playHoverChime(idx === null ? 0.96 : 1.12 + idx * 0.04);
      setHotspotIdx(idx);
      if (idx === null) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        return;
      }
      const spot = plate.hotspots[idx];
      if (!spot) return;
      const targetZoom = spot.zoom;
      // Shift image so (spot.x%, spot.y%) centers cleanly in the viewport
      const desiredX = 50 - spot.x;
      const desiredY = 50 - spot.y;
      setZoom(targetZoom);
      setPan(clampPan(desiredX, desiredY, targetZoom));
    },
    [plate, clampPan]
  );

  const handleSelectPlate = useCallback((nextId: ReliefPlate["id"]) => {
    khmerAudio.playHoverChime(1.06);
    setPlateId(nextId);
    setHotspotIdx(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleZoomDelta = useCallback(
    (delta: number) => {
      setZoom((prev) => {
        const next = Math.max(1, Math.min(3.2, Number((prev + delta).toFixed(2))));
        setPan((p) => clampPan(p.x, p.y, next));
        return next;
      });
    },
    [clampPan]
  );

  // Keyboard shortcuts: Escape closes, Left/Right steps through story details
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") {
        const next = hotspotIdx === null ? 0 : (hotspotIdx + 1) % plate.hotspots.length;
        focusHotspot(next);
      } else if (e.key === "ArrowLeft") {
        const prev =
          hotspotIdx === null
            ? plate.hotspots.length - 1
            : (hotspotIdx - 1 + plate.hotspots.length) % plate.hotspots.length;
        focusHotspot(prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hotspotIdx, plate, focusHotspot, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Angkor Bas-Relief Deep-Zoom Decoder"
    >
      {/* Full-Viewport Optical Inspection Stage */}
      <div className="relative flex h-full w-full overflow-hidden">
        {/* Interactive Deep-Zoom Carving Canvas (Left/Center on Desktop, Full on Mobile) */}
        <div
          ref={stageRef}
          onWheel={(e) => {
            e.preventDefault();
            handleZoomDelta(e.deltaY < 0 ? 0.28 : -0.28);
          }}
          onPointerDown={(e) => {
            if (zoom <= 1.02) return;
            const target = e.target as HTMLElement;
            if (target.closest("button")) return;
            dragRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              origX: pan.x,
              origY: pan.y,
            };
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active || !stageRef.current) return;
            const rect = stageRef.current.getBoundingClientRect();
            const dxPct = ((e.clientX - dragRef.current.startX) / rect.width) * (100 / zoom);
            const dyPct = ((e.clientY - dragRef.current.startY) / rect.height) * (100 / zoom);
            setPan(
              clampPan(dragRef.current.origX + dxPct, dragRef.current.origY + dyPct, zoom)
            );
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090806] md:pr-[430px] lg:pr-[460px] ${
            zoom > 1.02 ? "cursor-grab active:cursor-grabbing" : "cursor-default"
          }`}
        >
          {/* Warm Museum Spotlight Backdrop */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_45%_50%,#1b150e_0%,#080706_85%)]" />

          {/* Framed Interactive Sandstone Plate with Pixel-Locked Markers */}
          <div className="relative mx-3 my-20 flex max-h-[78dvh] max-w-[94vw] items-center justify-center overflow-hidden rounded-xl border border-[#d6ab62]/25 bg-[#0c0a07] shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:mx-8 md:max-h-[80dvh]">
            <div
              className="relative transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `scale(${zoom}) translate3d(${pan.x}%, ${pan.y}%, 0)`,
                transformOrigin: "center center",
              }}
            >
              <img
                key={plate.id}
                src={plate.image}
                alt={plate.title[lang]}
                draggable={false}
                className="block max-h-[76dvh] w-auto max-w-full select-none object-contain"
              />

              {/* Subtle Archival Vignette */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_82%_82%_at_50%_50%,transparent_58%,rgba(8,7,6,0.45)_100%)]" />

              {/* Minimalist Antique-Gold Numbered Hotspots (Counter-scaled so pins stay razor-crisp at 2.5x zoom!) */}
              {plate.hotspots.map((spot, idx) => {
                const isSelected = hotspotIdx === idx;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      focusHotspot(isSelected ? null : idx);
                      setDrawerOpen(true);
                    }}
                    style={{
                      left: `${spot.x}%`,
                      top: `${spot.y}%`,
                      transform: `translate(-50%, -50%) scale(${(1 / Math.sqrt(zoom)).toFixed(3)})`,
                    }}
                    aria-label={spot.title[lang]}
                    className="group absolute z-10 outline-none"
                  >
                    <span
                      className={`absolute -inset-2.5 rounded-full border transition-all duration-500 ${
                        isSelected
                          ? "scale-110 border-[#f2cd82] bg-[#f2cd82]/15"
                          : "scale-90 border-[#d6ab62]/45 opacity-70 group-hover:scale-110 group-hover:opacity-100"
                      }`}
                    />
                    <span
                      className={`relative flex h-7 w-7 items-center justify-center rounded-full border font-display text-[10.5px] tracking-wider shadow-lg transition-all duration-300 ${
                        isSelected
                          ? "border-[#fff2cf] bg-[#e6be72] font-semibold text-[#140e07]"
                          : "border-[#e6be72]/80 bg-[#120e09]/88 text-[#f4e2be] group-hover:border-[#fff0cf]"
                      }`}
                    >
                      {spot.indexLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom-Left Optical Zoom Controls (Minimal + / - / Reset) */}
          <div className="pointer-events-auto absolute bottom-5 left-5 z-20 hidden items-center gap-1.5 rounded-full border border-[#d6ab62]/28 bg-[#0f0c08]/90 px-2 py-1.5 backdrop-blur-md md:flex">
            <button
              type="button"
              onClick={() => handleZoomDelta(-0.4)}
              disabled={zoom <= 1.01}
              aria-label="Zoom out"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#e8d5b3] transition-colors hover:bg-[#241a0e] disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-display text-[10.5px] tracking-wider text-[#d6ab62] tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomDelta(0.4)}
              disabled={zoom >= 3.1}
              aria-label="Zoom in"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#e8d5b3] transition-colors hover:bg-[#241a0e] disabled:opacity-35"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {zoom > 1.02 && (
              <>
                <span className="h-3.5 w-[1px] bg-[#d6ab62]/25" />
                <button
                  type="button"
                  onClick={() => focusHotspot(null)}
                  className="rounded-full px-2.5 py-0.5 text-[10.5px] text-[#e8d5b3] transition-colors hover:bg-[#241a0e] hover:text-white"
                >
                  <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-wider uppercase"}>
                    {isKm ? "បង្ហាញទាំងមូល" : "Full Plate"}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* TOP FLOATING HEADER BAR (Unified Antique Gold & Sandstone — Zero Cluttered Icons) */}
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
                {isKm ? "បណ្ណសារចម្លាក់ថ្មអង្គរ" : "BAS-RELIEF ARCHIVE"}
              </h2>
              <span className="hidden font-display text-[10px] tracking-[0.18em] text-[#d6ab62]/80 sm:inline">
                {plate.plateNo}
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
              aria-label="Close Bas-Relief Archive"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 text-[#f4e2be] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* RIGHT EDITORIAL DECODER DRAWER */}
        <aside
          className={`pointer-events-auto absolute bottom-0 right-0 z-20 flex max-h-[58dvh] w-full flex-col border-t border-[#d6ab62]/25 bg-[#0c0a07]/96 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:bottom-5 md:right-5 md:top-[76px] md:max-h-none md:w-[410px] md:rounded-2xl md:border lg:w-[440px] ${
            drawerOpen
              ? "translate-y-0 md:translate-x-0"
              : "translate-y-[calc(100%-52px)] md:translate-x-[calc(100%+24px)] md:translate-y-0"
          }`}
        >
          {/* Desktop Collapse Tab */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? "Collapse panel" : "Expand panel"}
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
              {activeHotspot ? `${activeHotspot.indexLabel} · ${activeHotspot.title[lang]}` : plate.title[lang]}
            </span>
            <span className="shrink-0 text-[11px] text-[#d6ab62]">
              {drawerOpen ? (isKm ? "បិទចុះ ↓" : "Hide ↓") : isKm ? "អានការបកស្រាយ ↑" : "Read ↑"}
            </span>
          </button>

          <div className="museum-scroll flex-1 touch-auto overflow-y-auto p-5 sm:p-6">
            <p
              className={`text-[#d6ab62] ${
                isKm ? "font-khmer text-[11.5px]" : "font-display text-[10px] tracking-[0.22em] uppercase"
              }`}
            >
              {plate.templeLocation[lang]}
            </p>

            <h3
              className={`mt-1.5 text-[#faf0dc] ${
                isKm
                  ? "font-khmer text-[21px] font-medium leading-snug"
                  : "font-display text-[22px] leading-snug tracking-[0.04em]"
              }`}
            >
              {plate.title[lang]}
            </h3>

            <p
              className={`mt-1.5 text-[#bfa886] ${
                isKm ? "font-khmer text-[12px]" : "text-[12px]"
              }`}
            >
              {plate.era[lang]} · {plate.dimensions[lang]}
            </p>

            <div className="my-4 h-[1px] w-full bg-gradient-to-r from-[#d6ab62]/35 via-[#d6ab62]/12 to-transparent" />

            {/* Guided Story Detail Box OR Plate Overview */}
            {activeHotspot ? (
              <div className="rounded-xl border border-[#d6ab62]/35 bg-[#15100a] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[11px] tracking-[0.24em] text-[#e6be72]">
                    {isKm ? `ចំណុចទី ${activeHotspot.indexLabel} / 04` : `DETAIL ${activeHotspot.indexLabel} / 04`}
                  </span>
                  <button
                    type="button"
                    onClick={() => focusHotspot(null)}
                    className={`text-[11px] text-[#cbb89a]/75 underline-offset-4 hover:text-[#fff1d4] hover:underline ${
                      isKm ? "font-khmer" : "font-display text-[9.5px] tracking-wider uppercase"
                    }`}
                  >
                    {isKm ? "បង្ហាញផ្ទាំងទាំងមូល" : "Full Plate"}
                  </button>
                </div>

                <h4
                  className={`mt-2 text-[#fff1d4] ${
                    isKm
                      ? "font-khmer text-[17px] font-medium leading-snug"
                      : "font-display text-[17px] tracking-[0.04em]"
                  }`}
                >
                  {activeHotspot.title[lang]}
                </h4>
                <p
                  className={`mt-0.5 text-[#d6ab62]/85 ${
                    isKm ? "font-khmer text-[11.5px]" : "font-editorial text-[15px] italic"
                  }`}
                >
                  {activeHotspot.subtitle[lang]}
                </p>

                <p
                  className={`mt-3 text-[#e2d3b7]/92 ${
                    isKm
                      ? "font-khmer text-[13.5px] leading-[1.9]"
                      : "font-editorial text-[17px] leading-[1.6]"
                  }`}
                >
                  {activeHotspot.detail[lang]}
                </p>

                {/* Prev / Next Guided Tour Stepper */}
                <div className="mt-4 flex items-center justify-between border-t border-[#d6ab62]/15 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const prev =
                        ((hotspotIdx ?? 0) - 1 + plate.hotspots.length) % plate.hotspots.length;
                      focusHotspot(prev);
                    }}
                    className={`flex items-center gap-1 text-[11.5px] text-[#d8c4a0] transition-colors hover:text-[#fff1d4] ${
                      isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.18em] uppercase"
                    }`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>{isKm ? "ចំណុចមុន" : "Previous"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = ((hotspotIdx ?? 0) + 1) % plate.hotspots.length;
                      focusHotspot(next);
                    }}
                    className={`flex items-center gap-1 text-[11.5px] text-[#f0c97a] transition-colors hover:text-[#fff2d4] ${
                      isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.18em] uppercase"
                    }`}
                  >
                    <span>{isKm ? "ចំណុចបន្ទាប់" : "Next Detail"}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p
                  className={`text-[#dfd0b4]/92 ${
                    isKm
                      ? "font-khmer text-[13.5px] leading-[1.9]"
                      : "font-editorial text-[17.5px] leading-[1.6]"
                  }`}
                >
                  {plate.overview[lang]}
                </p>

                <button
                  type="button"
                  onClick={() => focusHotspot(0)}
                  className={`mt-4 w-full border border-[#d6ab62]/60 bg-[#22190e] px-4 py-2.5 text-[#fff1d4] transition-colors hover:border-[#f2cd82] hover:bg-[#312312] ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10.5px] tracking-[0.22em] uppercase"
                  }`}
                >
                  {isKm
                    ? "ចាប់ផ្ដើមពង្រីកអានរឿងចម្លាក់ (០១ → ០៤)"
                    : "Begin Guided Close-Up Tour (01 → 04)"}
                </button>
              </div>
            )}

            {/* 4 Numbered Story Hotspots Index */}
            <div className="mt-5 space-y-1.5">
              <p
                className={`mb-2 text-[#bfa886]/75 ${
                  isKm ? "font-khmer text-[11px]" : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                }`}
              >
                {isKm ? "ចំណុចសំខាន់លើផ្ទាំងចម្លាក់" : "CARVED DETAILS ON THIS PLATE"}
              </p>
              {plate.hotspots.map((spot, idx) => {
                const active = hotspotIdx === idx;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => focusHotspot(idx)}
                    className={`flex w-full items-baseline gap-3 rounded-lg border px-3 py-2 text-left transition-all ${
                      active
                        ? "border-[#e6be72]/70 bg-[#22190e] text-[#fff1d4]"
                        : "border-[#d6ab62]/15 bg-[#120e09] text-[#d0bea0]/85 hover:border-[#d6ab62]/45 hover:text-[#f6e8cc]"
                    }`}
                  >
                    <span className="font-display text-[10.5px] text-[#e6be72]">
                      {spot.indexLabel}
                    </span>
                    <span
                      className={`truncate ${
                        isKm ? "font-khmer text-[12.5px]" : "text-[12.5px]"
                      }`}
                    >
                      {spot.title[lang]}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-[10px] text-[#8f7c61]">{plate.credit}</p>

            {/* 4-Plate Archival Switcher */}
            <div className="mt-5 border-t border-[#d6ab62]/15 pt-4">
              <p
                className={`mb-2.5 text-[#bfa886]/80 ${
                  isKm ? "font-khmer text-[11px]" : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                }`}
              >
                {isKm ? "ផ្ទាំងចម្លាក់បុរាណទាំង ៤" : "4 ARCHIVAL RELIEF PLATES"}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {RELIEF_PLATES.map((p) => {
                  const active = p.id === plate.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPlate(p.id)}
                      className={`group relative aspect-[16/10] overflow-hidden rounded-lg border bg-[#14100b] text-left transition-all ${
                        active
                          ? "border-[#f2cd82] ring-1 ring-[#f2cd82]/45"
                          : "border-[#d6ab62]/18 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={p.image}
                        alt={p.title[lang]}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-transparent" />
                      <span
                        className={`absolute bottom-1.5 left-2 right-2 truncate text-[10.5px] text-[#f5e7cc] ${
                          isKm ? "font-khmer" : "font-display text-[9px] tracking-wider"
                        }`}
                      >
                        {p.title[lang].split(" (")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
