"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  ArchitecturalHotspot,
  MONUMENT_EXPEDITIONS,
  MonumentId,
} from "@/data/monumentExpeditions";
import { MONUMENT_EXPEDITIONS_KM } from "@/data/monumentExpeditionsKm";
import { khmerAudio } from "@/lib/audioEngine";
import { khmerNarrator } from "@/lib/narratorEngine";
import { Language, UI_COPY } from "@/lib/i18n";
import MonumentWalkthroughCanvas, {
  ProjectedHotspot,
} from "@/components/MonumentWalkthroughCanvas";

interface MonumentExplorerModalProps {
  monumentId: MonumentId | null;
  lang: Language;
  onToggleLang: () => void;
  onSelectMonumentId: (id: MonumentId) => void;
  onClose: () => void;
}

const MONUMENT_IDS: { id: MonumentId; num: string }[] = [
  { id: "angkor-wat", num: "01" },
  { id: "bayon", num: "02" },
  { id: "koh-ker", num: "03" },
];

export default function MonumentExplorerModal({
  monumentId,
  lang,
  onToggleLang,
  onSelectMonumentId,
  onClose,
}: MonumentExplorerModalProps) {
  const [stage, setStage] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [narratorMuted, setNarratorMuted] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [seeMoreOpen, setSeeMoreOpen] = useState<boolean>(false);
  const [selectedHotspot, setSelectedHotspot] = useState<ArchitecturalHotspot | null>(null);
  const [projectedHotspots, setProjectedHotspots] = useState<ProjectedHotspot[]>([]);

  const expedition = monumentId ? MONUMENT_EXPEDITIONS[monumentId] : null;
  const kmExp = monumentId ? MONUMENT_EXPEDITIONS_KM[monumentId] : null;
  const ui = UI_COPY[lang].explorer;
  const monCopy = UI_COPY[lang].monuments.items;

  // Auto-start 3D construction documentary from Chapter 01 AND completely stop background music while inside!
  useEffect(() => {
    if (!monumentId) {
      khmerNarrator.stop();
      khmerAudio.pauseAmbientForNarrator(false);
      setIsSpeaking(false);
      return;
    }
    khmerAudio.pauseAmbientForNarrator(true);
    khmerNarrator.init();
    setStage(0);
    setIsPlaying(true);
    setSeeMoreOpen(false);
    setSelectedHotspot(null);

    return () => {
      khmerNarrator.stop();
      khmerAudio.pauseAmbientForNarrator(false);
    };
  }, [monumentId]);

  // Play real spoken Khmer OR English MP3 narration track synced to active chapter!
  useEffect(() => {
    if (!expedition || !kmExp || !monumentId) return;

    if (!isPlaying) {
      khmerNarrator.stop();
      setIsSpeaking(false);
      return;
    }

    const stageEn = expedition.stages[stage];
    const stageKm = kmExp.stages[stage];
    if (!stageEn || !stageKm) return;

    const spokenText = lang === "km" ? stageKm.narration : stageEn.narration;

    khmerNarrator.setMuted(narratorMuted);
    khmerNarrator.speakStage({
      monumentId,
      stage,
      lang,
      text: spokenText,
      onStart: () => setIsSpeaking(!narratorMuted),
      onEnd: () => {
        setIsSpeaking(false);
        setStage((prev) => {
          if (prev < expedition.stages.length - 1) {
            khmerAudio.playHoverChime(0.92 + (prev + 1) * 0.06);
            return prev + 1;
          }
          setIsPlaying(false);
          return prev;
        });
      },
    });

    return () => {
      khmerNarrator.stop();
    };
  }, [expedition, kmExp, monumentId, stage, isPlaying, narratorMuted, lang]);

  // Keyboard shortcuts: Space = Pause/Resume, Escape = Close drawer or return
  useEffect(() => {
    if (!monumentId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedHotspot) setSelectedHotspot(null);
        else if (seeMoreOpen) setSeeMoreOpen(false);
        else {
          khmerNarrator.stop();
          onClose();
        }
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => {
          if (!prev && stage >= 5) setStage(0);
          return !prev;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [monumentId, selectedHotspot, seeMoreOpen, stage, onClose]);

  const handleTogglePlay = useCallback(() => {
    khmerAudio.unlock();
    khmerNarrator.unlock();
    khmerAudio.playHoverChime(1.06);
    setSelectedHotspot(null);
    setSeeMoreOpen(false);
    setIsPlaying((prev) => {
      if (!prev && stage >= 5) {
        setStage(0);
      }
      return !prev;
    });
  }, [stage]);

  const handleReplay = useCallback(() => {
    khmerAudio.unlock();
    khmerNarrator.unlock();
    khmerAudio.playMorphSlide();
    setSelectedHotspot(null);
    setSeeMoreOpen(false);
    setStage(0);
    setIsPlaying(true);
  }, []);

  const handleToggleNarrator = useCallback(() => {
    khmerAudio.unlock();
    khmerNarrator.unlock();
    setNarratorMuted((prev) => {
      const next = !prev;
      khmerNarrator.setMuted(next);
      if (next) setIsSpeaking(false);
      return next;
    });
  }, []);

  const handleOpenSeeMore = useCallback(() => {
    khmerAudio.unlock();
    khmerAudio.playHoverChime(1.12);
    setIsPlaying(false);
    setSelectedHotspot(null);
    setSeeMoreOpen(true);
  }, []);

  const handleHotspotsUpdate = useCallback((items: ProjectedHotspot[]) => {
    setProjectedHotspots(items);
  }, []);

  if (!expedition || !kmExp || !monumentId) return null;

  const activeStageEn = expedition.stages[stage] ?? expedition.stages[0];
  const activeStageKm = kmExp.stages[stage] ?? kmExp.stages[0];

  const displayName = lang === "km" ? kmExp.name : expedition.name;
  const displayYear = lang === "km" ? activeStageKm.year : activeStageEn.year;
  const displayPhaseLabel = lang === "km" ? activeStageKm.phaseLabel : activeStageEn.phaseLabel;
  const displayTitle = lang === "km" ? activeStageKm.title : activeStageEn.title;
  const displayActionBadge = lang === "km" ? activeStageKm.actionBadge : activeStageEn.title;
  const displayNarration = lang === "km" ? activeStageKm.narration : activeStageEn.narration;
  const displayDesc = lang === "km" ? activeStageKm.description : activeStageEn.description;
  const displayEng = lang === "km" ? activeStageKm.engineeringNote : activeStageEn.engineeringNote;
  const displayMetrics = lang === "km" ? activeStageKm.metrics : activeStageEn.metrics;

  const getHotspotCopy = (hs: ArchitecturalHotspot) => {
    if (lang === "km" && kmExp.hotspots[hs.id]) {
      return kmExp.hotspots[hs.id];
    }
    return {
      label: hs.label,
      category: hs.category,
      summary: hs.summary,
      detail: hs.detail,
    };
  };

  const selectedHotspotCopy = selectedHotspot ? getHotspotCopy(selectedHotspot) : null;

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col justify-between overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 68% 66% at 54% 44%, #3d3123 0%, #1d1812 50%, #0b0907 100%)",
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} 3D Construction Documentary`}
    >
      {/* Warm Angkor upper-right diffused sunbeam */}
      <div className="sunbeam-upper-right pointer-events-none absolute inset-0 z-10 opacity-85" />

      {/* Photorealistic 3D Stone-by-Stone Construction & 88k Sandstone Particle Assembly Engine */}
      <MonumentWalkthroughCanvas
        monumentId={monumentId}
        stage={stage}
        buildTarget={activeStageEn.buildLevel}
        isPlaying={isPlaying}
        focusHotspot={selectedHotspot}
        onHotspotsUpdate={handleHotspotsUpdate}
      />

      {/* Soft cinematic peripheral vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse 76% 70% at 50% 48%, transparent 48%, rgba(8, 7, 5, 0.72) 100%)",
        }}
      />

      {/* Floating Photorealistic UV-Anchored Interactive Architectural Pins */}
      {!seeMoreOpen &&
        projectedHotspots.map(({ hotspot, x, y, visible }) => {
          if (!visible) return null;
          const hsCopy = getHotspotCopy(hotspot);
          return (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => {
                khmerAudio.unlock();
                khmerAudio.playHoverChime(1.18);
                setIsPlaying(false);
                setSelectedHotspot((prev) => (prev?.id === hotspot.id ? null : hotspot));
              }}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`,
              }}
              className="group absolute left-0 top-0 z-20 flex items-center gap-2 outline-none"
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span className="absolute h-5 w-5 animate-ping rounded-full bg-[#e8c376]/45" />
                <span
                  className={`relative h-2.5 w-2.5 rounded-full border border-[#fff2d2] transition-transform duration-300 group-hover:scale-125 ${
                    selectedHotspot?.id === hotspot.id
                      ? "bg-[#fff0c6] shadow-[0_0_14px_#f4cf80]"
                      : "bg-[#d6ab62]"
                  }`}
                />
              </span>
              <span
                className={`rounded-full border border-[#d6ab62]/35 bg-[#120e0a]/78 px-3 py-1 text-[#f3e3c4] backdrop-blur-md transition-colors group-hover:border-[#f0cf88] ${
                  lang === "km"
                    ? "font-khmer text-[11px] tracking-normal"
                    : "text-[9px] tracking-[0.2em] uppercase"
                }`}
              >
                {hsCopy.label}
              </span>
            </button>
          );
        })}

      {/* =====================================================================
          RESPONSIVE MUSEUM TOP HEADER (Zero overflow on 390px iPhone!)
         ===================================================================== */}
      <header className="relative z-30 flex flex-col gap-2 px-3.5 pb-1 pt-[max(0.9rem,env(safe-area-inset-top))] sm:px-10 sm:py-5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Return & Active Monument Title */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                khmerNarrator.stop();
                khmerAudio.playTransitionWhoosh(-1);
                onClose();
              }}
              aria-label={ui.back}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#120e0a]/65 text-[#efe0c4] backdrop-blur-md transition-all hover:border-[#ebd098] hover:bg-[#241c13] sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-1.5 ${
                lang === "km"
                  ? "font-khmer text-[12px] tracking-normal"
                  : "text-[10px] tracking-[0.22em] uppercase"
              }`}
            >
              <ArrowLeft className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
              <span className="hidden whitespace-nowrap sm:inline">{ui.back}</span>
            </button>

            <div className="min-w-0">
              <h2
                className={`truncate text-[#f5e7ce] ${
                  lang === "km"
                    ? "font-khmer text-[14.5px] tracking-normal sm:text-[18px]"
                    : "font-display text-[13px] tracking-[0.14em] sm:text-[17px] sm:tracking-[0.18em]"
                }`}
              >
                {displayName}
              </h2>
              <p
                className={`truncate text-[#cbb694]/78 ${
                  lang === "km"
                    ? "font-khmer text-[10.5px] tracking-normal sm:text-[11px]"
                    : "text-[8.5px] tracking-[0.18em] uppercase sm:text-[9px] sm:tracking-[0.24em]"
                }`}
              >
                {displayPhaseLabel} · {displayYear}
              </p>
            </div>
          </div>

          {/* Center: Desktop Monument Switcher */}
          <nav className="hidden items-center gap-7 lg:flex">
            {MONUMENT_IDS.map((m, idx) => {
              const active = m.id === monumentId;
              const label = monCopy[idx]?.shortName ?? m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    khmerAudio.unlock();
                    khmerNarrator.unlock();
                    if (m.id !== monumentId) {
                      khmerAudio.playMorphSlide();
                      onSelectMonumentId(m.id);
                    }
                  }}
                  className={`relative whitespace-nowrap pb-1 transition-colors ${
                    lang === "km"
                      ? "font-khmer text-[12.5px] tracking-normal"
                      : "text-[10px] tracking-[0.22em] uppercase"
                  } ${active ? "text-[#f5e7ce]" : "text-[#bfa989]/50 hover:text-[#e5d1ae]"}`}
                >
                  <span className="mr-1.5 font-display text-[10px] text-[#d6ab62]/80">{m.num}</span>
                  {label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#ebd098] to-transparent" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Language Toggle, Narrator Voice Toggle & See More Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                khmerAudio.unlock();
                khmerNarrator.unlock();
                khmerAudio.playHoverChime(1.12);
                onToggleLang();
              }}
              aria-label="Switch Language Khmer / English"
              className="flex h-9 items-center gap-1 rounded-full border border-[#d6ab62]/35 bg-[#16110c]/70 px-2.5 text-[10px] backdrop-blur-md transition-colors hover:border-[#efd194] sm:h-auto sm:gap-1.5 sm:py-1.5"
            >
              <span
                className={`font-khmer text-[11px] ${
                  lang === "km" ? "font-medium text-[#f5e3be]" : "text-[#bfa989]/45"
                }`}
              >
                ខ្មែរ
              </span>
              <span className="text-[#d6ab62]/35">|</span>
              <span
                className={`font-display text-[9.5px] tracking-[0.12em] ${
                  lang === "en" ? "font-medium text-[#f5e3be]" : "text-[#bfa989]/45"
                }`}
              >
                EN
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleNarrator}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 backdrop-blur-md transition-all sm:h-auto sm:gap-2 sm:px-3.5 sm:py-1.5 ${
                lang === "km"
                  ? "font-khmer text-[11.5px] tracking-normal"
                  : "text-[10px] tracking-[0.2em] uppercase"
              } ${
                !narratorMuted
                  ? "border-[#d6ab62]/45 bg-[#1c160f]/75 text-[#f3e2c2]"
                  : "border-[#d6ab62]/20 bg-[#120e0a]/60 text-[#bfa989]/55"
              }`}
              title={ui.narrator}
              aria-label={ui.narrator}
            >
              {!narratorMuted ? (
                <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#e6c278]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="hidden whitespace-nowrap sm:inline">{ui.narrator}</span>
              {isSpeaking && !narratorMuted && (
                <span className="flex h-3 items-center gap-[2px]">
                  {[0.5, 1, 0.65].map((h, i) => (
                    <span
                      key={i}
                      className="w-[1.5px] animate-pulse rounded-full bg-[#f0cb82]"
                      style={{ height: `${Math.round(h * 11)}px`, animationDelay: `${i * 120}ms` }}
                    />
                  ))}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => (seeMoreOpen ? setSeeMoreOpen(false) : handleOpenSeeMore())}
              aria-label={seeMoreOpen ? ui.hideDetails : ui.seeMore}
              title={seeMoreOpen ? ui.hideDetails : ui.seeMore}
              className={`flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ab62]/55 bg-[#2a2015]/80 text-[#f6e6c5] backdrop-blur-md transition-all hover:border-[#f2d28b] hover:bg-[#3d2e1e] sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-1.5 ${
                lang === "km"
                  ? "font-khmer text-[12px] tracking-normal"
                  : "text-[10px] tracking-[0.2em] uppercase"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#e6c278]" />
              <span className="hidden whitespace-nowrap sm:inline">
                {seeMoreOpen ? ui.hideDetails : ui.seeMore}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Monument Switcher Row (clean single-line pills on < lg) */}
        <nav className="flex items-center justify-center gap-2 pt-0.5 lg:hidden">
          {MONUMENT_IDS.map((m, idx) => {
            const active = m.id === monumentId;
            const label = monCopy[idx]?.shortName ?? m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  khmerAudio.unlock();
                  khmerNarrator.unlock();
                  if (m.id !== monumentId) {
                    khmerAudio.playMorphSlide();
                    onSelectMonumentId(m.id);
                  }
                }}
                className={`whitespace-nowrap rounded-full border px-3 py-1 transition-all ${
                  lang === "km"
                    ? "font-khmer text-[11px] tracking-normal"
                    : "text-[9.5px] tracking-[0.16em] uppercase"
                } ${
                  active
                    ? "border-[#e8c67c]/65 bg-[#2c2115]/85 text-[#f7e7c8]"
                    : "border-[#d6ab62]/20 bg-[#120e0a]/55 text-[#bfa989]/65"
                }`}
              >
                <span className="mr-1 font-display text-[9px] text-[#d6ab62]/85">{m.num}</span>
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Live 3D Construction Activity Pill synced to active chapter */}
      {!seeMoreOpen && (
        <div className="pointer-events-none fixed left-6 top-24 z-20 hidden items-center gap-2.5 rounded-full border border-[#d6ab62]/30 bg-[#120e0a]/72 px-3.5 py-1.5 backdrop-blur-md sm:flex sm:left-10">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e8c376] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f0cb82]" />
          </span>
          <span
            className={`text-[#f0dfc0]/90 ${
              lang === "km"
                ? "font-khmer text-[11.5px] tracking-normal"
                : "text-[9.5px] tracking-[0.2em] uppercase"
            }`}
          >
            {displayActionBadge}
          </span>
        </div>
      )}

      {/* =====================================================================
          FLOATING HOTSPOT INSPECT CARD
         ===================================================================== */}
      {selectedHotspot && selectedHotspotCopy && !seeMoreOpen && (
        <aside className="fixed right-6 top-24 z-30 w-full max-w-xs border border-[#ebd098]/40 bg-[#110d09]/88 p-4 shadow-2xl backdrop-blur-xl sm:right-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span
                className={`text-[#d6ab62] ${
                  lang === "km"
                    ? "font-khmer text-[11px]"
                    : "text-[9px] tracking-[0.24em] uppercase"
                }`}
              >
                {selectedHotspotCopy.category}
              </span>
              <h3
                className={`mt-0.5 text-[#f7ebd4] ${
                  lang === "km"
                    ? "font-khmer text-[16px]"
                    : "font-display text-[17px] tracking-[0.06em]"
                }`}
              >
                {selectedHotspotCopy.label}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedHotspot(null)}
              className="p-1 text-[#cbb694]/70 hover:text-white"
              aria-label="Close detail"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <img
            src={selectedHotspot.image}
            alt={selectedHotspotCopy.label}
            className="mt-3 h-32 w-full border border-[#d6ab62]/25 object-cover"
          />
          <p
            className={`mt-3 font-medium leading-snug text-[#f2e2c2] ${
              lang === "km" ? "font-khmer text-[12.5px]" : "text-[12px]"
            }`}
          >
            {selectedHotspotCopy.summary}
          </p>
          <p
            className={`mt-1.5 leading-relaxed text-[#cbb694]/85 ${
              lang === "km" ? "font-khmer text-[12px]" : "text-[11.5px]"
            }`}
          >
            {selectedHotspotCopy.detail}
          </p>
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`mt-3.5 flex w-full items-center justify-center gap-2 border border-[#d6ab62]/45 bg-[#261d13]/80 py-2 text-[#f6e6c5] transition-colors hover:border-[#f0cf88] ${
              lang === "km"
                ? "font-khmer text-[12px]"
                : "text-[9.5px] tracking-[0.22em] uppercase"
            }`}
          >
            <Play className="h-3 w-3" />
            <span>{ui.resumeBuild}</span>
          </button>
        </aside>
      )}

      {/* =====================================================================
          SLIDE-OVER "STOP & SEE MORE" ARCHIVAL & ENGINEERING DRAWER
         ===================================================================== */}
      {seeMoreOpen && (
        <aside className="museum-scroll fixed bottom-24 right-6 top-20 z-30 w-[calc(100vw-3rem)] max-w-md overflow-y-auto border border-[#d6ab62]/35 bg-[#100c08]/92 p-6 shadow-2xl backdrop-blur-xl sm:right-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span
                className={`text-[#d6ab62] ${
                  lang === "km"
                    ? "font-khmer text-[11.5px]"
                    : "text-[9px] tracking-[0.26em] uppercase"
                }`}
              >
                {displayPhaseLabel} · {displayYear}
              </span>
              <h3
                className={`mt-1 leading-snug text-[#f7ebd4] ${
                  lang === "km"
                    ? "font-khmer text-[20px]"
                    : "font-display text-[22px] tracking-[0.06em]"
                }`}
              >
                {displayTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSeeMoreOpen(false)}
              className="p-1 text-[#cbb694]/70 hover:text-white"
              aria-label="Close archival drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 overflow-hidden border border-[#d6ab62]/25">
            <img
              src={activeStageEn.plateImage}
              alt={displayTitle}
              className="h-44 w-full object-cover"
            />
          </div>

          <p
            className={`mt-4 leading-relaxed text-[#efe0c4] ${
              lang === "km" ? "font-khmer text-[14px]" : "font-editorial text-[18px]"
            }`}
          >
            {displayDesc}
          </p>

          <div className="mt-4 border-l-2 border-[#d6ab62]/70 bg-[#1c160f]/80 px-4 py-3">
            <span
              className={`block text-[#d6ab62] ${
                lang === "km"
                  ? "font-khmer text-[11px]"
                  : "text-[9px] tracking-[0.24em] uppercase"
              }`}
            >
              {ui.howBuiltHeading}
            </span>
            <p
              className={`mt-1 leading-relaxed text-[#dfd0b3]/90 ${
                lang === "km" ? "font-khmer text-[12.5px]" : "text-[12.5px]"
              }`}
            >
              {displayEng}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#d6ab62]/20 py-3.5">
            {displayMetrics.map((m) => (
              <div key={m.label}>
                <span
                  className={`block text-[#bfa989]/70 ${
                    lang === "km"
                      ? "font-khmer text-[10px]"
                      : "text-[8.5px] tracking-[0.18em] uppercase"
                  }`}
                >
                  {m.label}
                </span>
                <span
                  className={`mt-0.5 block text-[#f5e3be] ${
                    lang === "km" ? "font-khmer text-[12px]" : "font-display text-[12px]"
                  }`}
                >
                  {m.value}
                </span>
              </div>
            ))}
          </div>

          <div
            className={`mt-4 space-y-1.5 text-[11.5px] text-[#cbb694]/80 ${
              lang === "km" ? "font-khmer" : ""
            }`}
          >
            <div className="flex justify-between gap-2">
              <span className="text-[#bfa989]/65">{ui.sovereign}</span>
              <span className="text-right text-[#f2e2c2]">
                {lang === "km" ? kmExp.sovereign : expedition.sovereign}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#bfa989]/65">{ui.workforce}</span>
              <span className="text-right text-[#f2e2c2]">
                {lang === "km" ? kmExp.workforce : expedition.workforce}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#bfa989]/65">{ui.peakHeight}</span>
              <span className="text-right text-[#f2e2c2]">
                {lang === "km" ? kmExp.peakHeight : expedition.peakHeight}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTogglePlay}
            className={`mt-5 flex w-full items-center justify-center gap-2 border border-[#d6ab62]/60 bg-[#2b2116] py-2.5 text-[#f8e8c8] transition-colors hover:border-[#f2d28b] hover:bg-[#3d2e1e] ${
              lang === "km"
                ? "font-khmer text-[12.5px]"
                : "text-[10px] tracking-[0.24em] uppercase"
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            <span>{ui.resumeBuild}</span>
          </button>
        </aside>
      )}

      {/* =====================================================================
          BOTTOM CINEMA SUBTITLE & INTERACTIVE 6-CHAPTER TIMELINE
         ===================================================================== */}
      <footer className="relative z-30 flex flex-col items-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 sm:px-10 sm:pb-7">
        {/* Cinema Documentary Subtitle synced to the Spoken Narrator */}
        <div
          className={`mb-3 max-w-3xl text-center transition-opacity duration-300 sm:mb-4 ${
            seeMoreOpen ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div
            className={`inline-flex flex-wrap items-center justify-center gap-1.5 text-[#e6c278] sm:gap-2 ${
              lang === "km"
                ? "font-khmer text-[11px] tracking-normal sm:text-[12px]"
                : "text-[9px] tracking-[0.24em] uppercase sm:text-[9.5px] sm:tracking-[0.28em]"
            }`}
          >
            <span>{displayYear}</span>
            <span className="text-[#d6ab62]/45">·</span>
            <span>{displayTitle}</span>
            {!isPlaying && (
              <>
                <span className="text-[#d6ab62]/45">·</span>
                <span className="text-[#f3d48c]">{ui.pausedHint}</span>
              </>
            )}
          </div>
          <p
            className={`mt-1 leading-relaxed text-[#f6ead3]/95 sm:mt-1.5 ${
              lang === "km"
                ? "font-khmer text-[13px] sm:text-[16.5px]"
                : "font-editorial text-[14.5px] sm:text-[19px]"
            }`}
            style={{ textShadow: "0 2px 16px rgba(0,0,0,0.95)" }}
          >
            “{displayNarration}”
          </p>
        </div>

        {/* Interactive Construction Timeline Strip + Play/Pause Controls */}
        <div className="flex w-full max-w-5xl flex-col-reverse items-center gap-3 border-t border-[#d6ab62]/22 pt-3 sm:flex-row sm:gap-6 sm:pt-3.5">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-[#d6ab62]/55 bg-[#241b12]/85 px-4 py-1.5 text-[#f7e7c6] transition-all hover:border-[#f0cf88] hover:bg-[#382a1b] ${
                lang === "km"
                  ? "font-khmer text-[12px] tracking-normal"
                  : "text-[10px] tracking-[0.22em] uppercase"
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? ui.stopPause : stage >= 5 ? ui.replay : ui.resume}</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              title={ui.replay}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6ab62]/30 bg-[#15100c]/75 text-[#d9c4a1]/80 transition-colors hover:border-[#ebd098] hover:text-[#f7e7c6]"
              aria-label={ui.replay}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 6 Clickable Dated Construction Chapters */}
          <div className="relative w-full flex-1">
            <div className="pointer-events-none absolute left-4 right-4 top-[9px] h-[1px] bg-[#d6ab62]/25">
              <div
                className="h-full bg-gradient-to-r from-[#d6ab62] to-[#f4d48c] transition-all duration-700"
                style={{ width: `${(stage / 5) * 100}%` }}
              />
            </div>

            <div className="relative grid grid-cols-6 gap-1">
              {expedition.stages.map((s, idx) => {
                const isActive = s.stage === stage;
                const isBuilt = s.stage <= stage;
                const fullYear = lang === "km" ? kmExp.stages[idx]?.year ?? s.year : s.year;
                const shortYear = fullYear.replace(/^គ\.ស\.\s*/, "").replace(/\s*CE$/, "");
                return (
                  <button
                    key={s.stage}
                    type="button"
                    onClick={() => {
                      khmerAudio.unlock();
                      khmerNarrator.unlock();
                      khmerAudio.playHoverChime(0.92 + s.stage * 0.06);
                      setSelectedHotspot(null);
                      setStage(s.stage);
                    }}
                    className="group flex flex-col items-center text-center outline-none"
                  >
                    <span
                      className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-all duration-300 ${
                        isActive
                          ? "scale-110 border-[#fff0c6] bg-[#d6ab62] shadow-[0_0_14px_rgba(232,195,118,0.7)]"
                          : isBuilt
                          ? "border-[#d6ab62] bg-[#362919]"
                          : "border-[#d6ab62]/30 bg-[#120e0a] group-hover:border-[#d6ab62]/75"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? "bg-[#120e0a]" : isBuilt ? "bg-[#e8c67c]" : "bg-[#d6ab62]/30"
                        }`}
                      />
                    </span>
                    <span
                      className={`mt-1 whitespace-nowrap transition-colors sm:mt-1.5 ${
                        lang === "km"
                          ? "font-khmer text-[10.5px]"
                          : "font-display text-[9.5px] tracking-[0.1em] sm:text-[10px] sm:tracking-[0.14em]"
                      } ${
                        isActive
                          ? "text-[#f8e7c4]"
                          : isBuilt
                          ? "text-[#d5be96]/85"
                          : "text-[#bfa989]/45 group-hover:text-[#e2cda8]"
                      }`}
                    >
                      <span className="sm:hidden">{shortYear}</span>
                      <span className="hidden sm:inline">{fullYear}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <span
            className={`hidden shrink-0 text-[#bfa989]/65 xl:block ${
              lang === "km"
                ? "font-khmer text-[10.5px]"
                : "text-[9px] tracking-[0.2em] uppercase"
            }`}
          >
            {ui.controlsHint}
          </span>
        </div>
      </footer>
    </div>
  );
}
