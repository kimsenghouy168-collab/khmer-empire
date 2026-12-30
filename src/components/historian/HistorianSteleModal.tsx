"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronRight } from "lucide-react";
import {
  HISTORIAN_ARCHIVE,
  HistorianTopic,
  PlatformDestination,
  STELE_BLESSING_PRESETS,
} from "@/data/historianSteleData";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface HistorianSteleModalProps {
  open: boolean;
  lang: Language;
  onToggleLang: () => void;
  onNavigateDestination: (dest: PlatformDestination) => void;
  onClose: () => void;
}

function matchTopics(query: string): HistorianTopic[] {
  const q = query.trim().toLowerCase();
  if (!q) return HISTORIAN_ARCHIVE;

  const scored = HISTORIAN_ARCHIVE.map((topic) => {
    let score = 0;
    for (const kw of topic.keywords) {
      if (q.includes(kw.toLowerCase()) || kw.toLowerCase().includes(q)) {
        score += 4;
      }
    }
    if (
      topic.question.km.toLowerCase().includes(q) ||
      topic.question.en.toLowerCase().includes(q)
    ) {
      score += 6;
    }
    if (
      topic.answer.km.toLowerCase().includes(q) ||
      topic.answer.en.toLowerCase().includes(q)
    ) {
      score += 2;
    }
    return { topic, score };
  });

  const matched = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  return matched.length > 0 ? matched.map((m) => m.topic) : HISTORIAN_ARCHIVE;
}

export default function HistorianSteleModal({
  open,
  lang,
  onToggleLang,
  onNavigateDestination,
  onClose,
}: HistorianSteleModalProps) {
  const [mode, setMode] = useState<"historian" | "stele">("historian");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>(HISTORIAN_ARCHIVE[0].id);

  // Sandstone Stele Carver state
  const [steleName, setSteleName] = useState("");
  const [steleBlessing, setSteleBlessing] = useState("");
  const [steleMotif, setSteleMotif] = useState<"towers" | "lotus" | "naga">("towers");
  const [steleMsg, setSteleMsg] = useState("");
  const steleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sandstoneTexRef = useRef<HTMLImageElement | null>(null);

  const isKm = lang === "km";

  const filteredTopics = useMemo(() => matchTopics(searchQuery), [searchQuery]);
  const activeTopic = useMemo(() => {
    const found = filteredTopics.find((t) => t.id === selectedTopicId);
    return found ?? filteredTopics[0] ?? HISTORIAN_ARCHIVE[0];
  }, [filteredTopics, selectedTopicId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /**
   * Render Realistic Chiseled Angkorian Sandstone Stele Tablet (1400x920 HD PNG)
   * Composites real sandstone PBR texture + oblique gallery spotlight + V-groove chiseled lettering.
   */
  useEffect(() => {
    if (!open || mode !== "stele") return;
    const canvas = steleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;

    const renderStele = (texImg?: HTMLImageElement) => {
      if (cancelled) return;
      const W = 1400;
      const H = 920;
      canvas.width = W;
      canvas.height = H;

      // 1. Real Angkorian Sandstone Texture Base
      ctx.fillStyle = "#271e15";
      ctx.fillRect(0, 0, W, H);
      if (texImg && texImg.complete && texImg.naturalWidth > 0) {
        ctx.save();
        ctx.filter = "sepia(0.35) contrast(1.12) brightness(0.56)";
        // Tile 2x2 cleanly so grain stays razor sharp across 1400x920
        const pat = ctx.createPattern(texImg, "repeat");
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, W, H);
        } else {
          ctx.drawImage(texImg, 0, 0, W, H);
        }
        ctx.restore();
      }

      // 2. Oblique Raking Museum Spotlight (upper right warm sandstone light -> deep shadow lower left)
      const rake = ctx.createRadialGradient(W * 0.82, H * 0.14, 40, W * 0.55, H * 0.5, W * 0.88);
      rake.addColorStop(0, "rgba(238, 198, 130, 0.24)");
      rake.addColorStop(0.45, "rgba(42, 32, 22, 0.35)");
      rake.addColorStop(1, "rgba(9, 7, 5, 0.84)");
      ctx.fillStyle = rake;
      ctx.fillRect(0, 0, W, H);

      // 3. Recessed Chiseled Double-Bevel Stone Stele Frame
      // Deep shadow groove
      ctx.strokeStyle = "rgba(8, 6, 4, 0.9)";
      ctx.lineWidth = 7;
      ctx.strokeRect(54, 54, W - 108, H - 108);
      // Warm stone catchlight edge
      ctx.strokeStyle = "rgba(226, 188, 124, 0.48)";
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 58, W - 116, H - 116);
      // Inner engraved hairline
      ctx.strokeStyle = "rgba(214, 171, 98, 0.24)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(82, 82, W - 164, H - 164);

      // Corner carved diamond rosettes
      const corners = [
        [82, 82],
        [W - 82, 82],
        [82, H - 82],
        [W - 82, H - 82],
      ];
      corners.forEach(([cx, cy]) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#16100a";
        ctx.fillRect(-7, -7, 14, 14);
        ctx.strokeStyle = "rgba(226, 188, 124, 0.6)";
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();
      });

      // 4. Engraved Angkorian Crown Emblem at Top Center (y = 195)
      const drawEngravedPath = (drawFn: () => void) => {
        // Dark recessed chisel shadow
        ctx.save();
        ctx.translate(-1.5, -1.5);
        ctx.strokeStyle = "rgba(8, 5, 3, 0.92)";
        ctx.lineWidth = 3.2;
        drawFn();
        ctx.restore();
        // Warm illuminated stone rim
        ctx.save();
        ctx.translate(1.5, 1.5);
        ctx.strokeStyle = "rgba(240, 206, 144, 0.68)";
        ctx.lineWidth = 1.8;
        drawFn();
        ctx.restore();
      };

      ctx.save();
      ctx.translate(W / 2, 198);
      if (steleMotif === "towers") {
        drawEngravedPath(() => {
          ctx.beginPath();
          // 5 Iconic Lotus Spires silhouette
          ctx.moveTo(-140, 44);
          ctx.lineTo(-118, 8);
          ctx.lineTo(-96, 44);
          ctx.moveTo(-82, 44);
          ctx.lineTo(-56, -12);
          ctx.lineTo(-30, 44);
          ctx.moveTo(-34, 44);
          ctx.lineTo(0, -48);
          ctx.lineTo(34, 44);
          ctx.moveTo(30, 44);
          ctx.lineTo(56, -12);
          ctx.lineTo(82, 44);
          ctx.moveTo(96, 44);
          ctx.lineTo(118, 8);
          ctx.lineTo(140, 44);
          ctx.moveTo(-175, 48);
          ctx.lineTo(175, 48);
          ctx.stroke();
        });
      } else if (steleMotif === "lotus") {
        drawEngravedPath(() => {
          for (let i = -3; i <= 3; i++) {
            ctx.save();
            ctx.rotate(i * 0.25);
            ctx.beginPath();
            ctx.moveTo(0, 38);
            ctx.quadraticCurveTo(22, -8, 0, -52);
            ctx.quadraticCurveTo(-22, -8, 0, 38);
            ctx.stroke();
            ctx.restore();
          }
        });
      } else {
        drawEngravedPath(() => {
          ctx.beginPath();
          ctx.arc(0, 40, 74, Math.PI, 0);
          ctx.stroke();
          for (let i = -3; i <= 3; i++) {
            const ang = -Math.PI / 2 + i * 0.36;
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * 74, 40 + Math.sin(ang) * 74, 11, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      }
      ctx.restore();

      // 5. True V-Groove Chiseled Typography Helper
      const drawChiseledText = (
        text: string,
        y: number,
        font: string,
        fillMain: string
      ) => {
        ctx.textAlign = "center";
        ctx.font = font;
        // Deep upper-left carved shadow
        ctx.fillStyle = "rgba(6, 4, 2, 0.92)";
        ctx.fillText(text, W / 2 - 2, y - 2);
        // Subtle lower-right sunlit rim catchlight
        ctx.fillStyle = "rgba(248, 220, 162, 0.38)";
        ctx.fillText(text, W / 2 + 1.8, y + 2);
        // Core engraved stone letter
        ctx.fillStyle = fillMain;
        ctx.fillText(text, W / 2, y);
      };

      drawChiseledText(
        "សិលាចារឹកចក្រភពខ្មែរ · ANGKOR SANDSTONE STELE",
        312,
        '500 22px "Noto Serif Khmer", "Cinzel", serif',
        "rgba(226, 188, 124, 0.85)"
      );

      const engravedName =
        steleName.trim() || (isKm ? "កូនខ្មែរស្នងមរតកអង្គរ" : "HEIR OF ANGKOR");
      drawChiseledText(
        engravedName,
        466,
        '600 76px "Noto Serif Khmer", "Cinzel", serif',
        "#f3e1bd"
      );

      // Chiseled center divider line
      ctx.strokeStyle = "rgba(8, 5, 3, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(310, 524);
      ctx.lineTo(W - 310, 524);
      ctx.stroke();

      ctx.strokeStyle = "rgba(226, 188, 124, 0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(310, 526);
      ctx.lineTo(W - 310, 526);
      ctx.stroke();

      const engravedBlessing =
        steleBlessing.trim() || STELE_BLESSING_PRESETS[0][lang];
      drawChiseledText(
        engravedBlessing,
        616,
        '400 32px "Noto Serif Khmer", "Cormorant Garamond", serif',
        "#dfd0b1"
      );

      drawChiseledText(
        "គ.ស. ៨០២ — ១៤៣១ · KHMEREMPIRE.VERCEL.APP",
        782,
        '500 20px "Noto Serif Khmer", "Cinzel", serif',
        "rgba(214, 171, 98, 0.68)"
      );
    };

    if (sandstoneTexRef.current && sandstoneTexRef.current.complete) {
      renderStele(sandstoneTexRef.current);
    } else {
      renderStele();
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        sandstoneTexRef.current = img;
        renderStele(img);
      };
      img.src = "/assets/monuments/sandstone-pbr.jpg";
    }

    return () => {
      cancelled = true;
    };
  }, [open, mode, steleName, steleBlessing, steleMotif, lang, isKm]);

  const handleDownloadStele = () => {
    const canvas = steleCanvasRef.current;
    if (!canvas) return;
    khmerAudio.playHoverChime(1.18);
    const link = document.createElement("a");
    link.download = "khmer-empire-sandstone-stele.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    setSteleMsg(
      isKm
        ? "បានទាញយកផ្ទាំងសិលាចារឹកថ្មភក់ HD (1400×920) រួចរាល់"
        : "HD Sandstone Stele (1400×920 PNG) downloaded."
    );
    window.setTimeout(() => setSteleMsg(""), 4000);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Angkor Historian Archive & Sandstone Stele Studio"
    >
      {/* Top Editorial Header Bar (Zero Generic Icons, Strictly Antique Gold & Sandstone) */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#d6ab62]/18 bg-[#0c0a07]/92 px-4 py-3.5 backdrop-blur-md sm:px-8 sm:py-4">
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e6be72]" />
          <h2
            className={`text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[14px] font-medium sm:text-[15.5px]"
                : "font-display text-[11.5px] tracking-[0.22em] uppercase sm:text-[13px]"
            }`}
          >
            {isKm ? "បណ្ណសារអ្នកប្រវត្តិសាស្ត្រ & សិលាចារឹក" : "HISTORIAN & STELE STUDIO"}
          </h2>
        </div>

        {/* Center Chamber Switcher */}
        <div className="hidden items-center rounded-full border border-[#d6ab62]/28 bg-[#120e0a] p-0.5 md:flex">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.06);
              setMode("historian");
            }}
            className={`rounded-full px-4 py-1 text-[11px] outline-none transition-colors focus:outline-none ${
              mode === "historian"
                ? "bg-[#2a1f10] text-[#fff1d4]"
                : "text-[#cbb89a]/70 hover:text-[#f5e7ce]"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.18em] uppercase"}>
              {isKm ? "សួរអ្នកប្រវត្តិសាស្ត្រអង្គរ" : "Ask the Historian"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.14);
              setMode("stele");
            }}
            className={`rounded-full px-4 py-1 text-[11px] outline-none transition-colors focus:outline-none ${
              mode === "stele"
                ? "bg-[#2a1f10] text-[#fff1d4]"
                : "text-[#cbb89a]/70 hover:text-[#f5e7ce]"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.18em] uppercase"}>
              {isKm ? "ឆ្លាក់សិលាចារឹកថ្មភក់" : "Carve Sandstone Stele"}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.1);
              onToggleLang();
            }}
            className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/30 bg-[#120e0a] px-2.5 py-1 text-[10.5px] transition-colors hover:border-[#f0c97a]"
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
            aria-label="Close Historian & Stele Studio"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#120e0a] text-[#f4e2be] transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10] sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Chamber Switcher */}
      <div className="relative z-20 flex shrink-0 justify-center border-b border-[#d6ab62]/14 bg-[#0c0a07]/85 px-4 py-2 md:hidden">
        <div className="flex w-full max-w-sm rounded-full border border-[#d6ab62]/28 bg-[#120e0a] p-0.5">
          <button
            type="button"
            onClick={() => setMode("historian")}
            className={`flex-1 rounded-full py-1 text-center text-[11px] transition-colors ${
              mode === "historian" ? "bg-[#2a1f10] text-[#fff1d4]" : "text-[#cbb89a]/70"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-wider uppercase"}>
              {isKm ? "អ្នកប្រវត្តិសាស្ត្រ" : "Historian"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode("stele")}
            className={`flex-1 rounded-full py-1 text-center text-[11px] transition-colors ${
              mode === "stele" ? "bg-[#2a1f10] text-[#fff1d4]" : "text-[#cbb89a]/70"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-wider uppercase"}>
              {isKm ? "ឆ្លាក់សិលាចារឹក" : "Carve Stele"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="museum-scroll flex-1 touch-auto select-text overflow-y-auto px-4 py-6 pb-[max(2.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8">
        {mode === "historian" ? (
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Search + 9 Curated Archaeological Inquiry Index */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isKm
                      ? "ស្វែងរក៖ អង្គរវត្ត, បាក់ឌុប, កោះកេរ្តិ៍, មន្ទីរពេទ្យ ១០២, ជីវ តាក្វាន់..."
                      : "Search: Angkor Wat, Bac II, Koh Ker, hospitals, Zhou Daguan..."
                  }
                  className={`w-full border border-[#d6ab62]/35 bg-[#100d09] px-4 py-3 text-[#faf0dc] placeholder-[#7d6c56] outline-none transition-colors focus:border-[#f0c97a] ${
                    isKm ? "font-khmer text-[13.5px]" : "text-[13.5px]"
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                {filteredTopics.map((topic) => {
                  const active = topic.id === activeTopic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.08);
                        setSelectedTopicId(topic.id);
                      }}
                      className={`flex w-full items-baseline gap-3.5 border px-4 py-3 text-left outline-none transition-all focus:outline-none ${
                        active
                          ? "border-[#e6be72]/80 bg-[#1e170e] text-[#fff2d4]"
                          : "border-[#d6ab62]/15 bg-[#0f0c08] text-[#cbb89a]/82 hover:border-[#d6ab62]/45 hover:text-[#f5e7ce]"
                      }`}
                    >
                      <span className="shrink-0 font-display text-[10.5px] tracking-widest text-[#d6ab62]">
                        {topic.indexNo}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`truncate ${
                            isKm
                              ? "font-khmer text-[13.5px] font-medium"
                              : "text-[13.5px] font-medium"
                          }`}
                        >
                          {topic.question[lang]}
                        </p>
                        <p
                          className={`mt-0.5 truncate text-[#a69274] ${
                            isKm ? "font-khmer text-[11px]" : "text-[11px]"
                          }`}
                        >
                          {topic.summary[lang]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Deep Verified Archival Monograph Response + Cross-Phase Action */}
            <article className="border border-[#d6ab62]/24 bg-[#0f0c08] p-6 sm:p-9 lg:col-span-7">
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className={`text-[#d6ab62] ${
                    isKm
                      ? "font-khmer text-[12px]"
                      : "font-display text-[10px] tracking-[0.26em] uppercase"
                  }`}
                >
                  {activeTopic.indexNo} · {activeTopic.category[lang]}
                </span>
              </div>

              <h3
                className={`mt-3 text-[#faf0dc] ${
                  isKm
                    ? "font-khmer text-[22px] font-medium leading-[1.6] sm:text-[26px]"
                    : "font-editorial text-[29px] leading-snug sm:text-[34px]"
                }`}
              >
                {activeTopic.question[lang]}
              </h3>

              <div className="my-5 h-[1px] w-full bg-gradient-to-r from-[#d6ab62]/40 via-[#d6ab62]/15 to-transparent" />

              <div
                className={`whitespace-pre-line text-[#e3d4b8]/94 ${
                  isKm
                    ? "font-khmer text-[14.5px] leading-[1.95]"
                    : "font-editorial text-[19px] leading-[1.72]"
                }`}
              >
                {activeTopic.answer[lang]}
              </div>

              {/* Archival Citation */}
              {activeTopic.citations.length > 0 && (
                <div className="mt-7 border-l-2 border-[#d6ab62]/55 bg-[#15100a] py-3.5 pl-4 pr-4">
                  <p
                    className={`text-[#d6ab62] ${
                      isKm
                        ? "font-khmer text-[11px]"
                        : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                    }`}
                  >
                    {isKm ? "កំណត់ត្រាបុរាណវិទ្យា" : "ARCHAEOLOGICAL RECORD"}
                  </p>
                  {activeTopic.citations.map((c, idx) => (
                    <p
                      key={idx}
                      className={`mt-1.5 text-[#d5c3a4] ${
                        isKm ? "font-khmer text-[13px] leading-[1.8]" : "text-[13px] leading-relaxed"
                      }`}
                    >
                      {c[lang]}
                    </p>
                  ))}
                </div>
              )}

              {/* Direct Cross-Link to Matching Interactive Phase */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#d6ab62]/15 pt-6">
                <span
                  className={`text-[#a69274] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px]"
                  }`}
                >
                  {isKm
                    ? "ស្វែងយល់បន្ថែមក្នុងបណ្ណសារអន្តរកម្ម៖"
                    : "Continue exploring in the live archive:"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    khmerAudio.playMandalaPortal();
                    onClose();
                    onNavigateDestination(activeTopic.destination);
                  }}
                  className={`inline-flex items-center gap-2 border border-[#e6be72]/75 bg-[#261c0f] px-5 py-2.5 text-[#fff2d4] transition-colors hover:bg-[#352613] ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.22em] uppercase"
                  }`}
                >
                  <span>{activeTopic.destinationLabel[lang]}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          </div>
        ) : (
          /* CHAMBER II: REAL SANDSTONE-TEXTURED CHISELED STELE CARVER */
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="space-y-5 border border-[#d6ab62]/22 bg-[#0f0c08] p-6 sm:p-7 lg:col-span-5">
              <div>
                <p
                  className={`text-[#d6ab62] ${
                    isKm
                      ? "font-khmer text-[11.5px]"
                      : "font-display text-[10px] tracking-[0.26em] uppercase"
                  }`}
                >
                  {isKm ? "រោងជាងសិលាចារឹកអង្គរ" : "ANGKOR EPIGRAPHY STUDIO"}
                </p>
                <h3
                  className={`mt-1.5 text-[#faf0dc] ${
                    isKm
                      ? "font-khmer text-[21px] font-medium"
                      : "font-display text-[21px] tracking-[0.06em]"
                  }`}
                >
                  {isKm ? "ឆ្លាក់ឈ្មោះលើផ្ទាំងថ្មភក់" : "Carve Your Sandstone Stele"}
                </h3>
              </div>

              <div>
                <label
                  htmlFor="stele-name-field"
                  className={`block text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ឈ្មោះឆ្លាក់លើថ្ម (ខ្មែរ ឬ អង់គ្លេស)" : "Name to Engrave (Khmer or English)"}
                </label>
                <input
                  id="stele-name-field"
                  type="text"
                  maxLength={26}
                  value={steleName}
                  onChange={(e) => setSteleName(e.target.value)}
                  placeholder={isKm ? "ឧទាហរណ៍៖ ហ៊ួយ គឹមសេង" : "e.g., Houy Kimseng"}
                  className={`mt-2 w-full border border-[#d6ab62]/35 bg-[#090705] px-4 py-2.5 text-[#faf0dc] placeholder-[#7d6c56] outline-none focus:border-[#f0c97a] ${
                    isKm ? "font-khmer text-[15px]" : "text-[14.5px]"
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="stele-blessing-field"
                  className={`block text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ពាក្យប្រសិទ្ធី ឬសារអមតៈ" : "Inscription or Blessing"}
                </label>
                <input
                  id="stele-blessing-field"
                  type="text"
                  maxLength={56}
                  value={steleBlessing}
                  onChange={(e) => setSteleBlessing(e.target.value)}
                  placeholder={STELE_BLESSING_PRESETS[0][lang]}
                  className={`mt-2 w-full border border-[#d6ab62]/35 bg-[#090705] px-4 py-2.5 text-[#faf0dc] placeholder-[#7d6c56] outline-none focus:border-[#f0c97a] ${
                    isKm ? "font-khmer text-[13.5px]" : "text-[13.5px]"
                  }`}
                />
                {/* Quick Inscription Presets */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {STELE_BLESSING_PRESETS.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.06 + i * 0.04);
                        setSteleBlessing(preset[lang]);
                      }}
                      className={`rounded-full border border-[#d6ab62]/22 bg-[#15100a] px-2.5 py-0.5 text-[10.5px] text-[#cbb89a] transition-colors hover:border-[#f0c97a] hover:text-[#fff1d4] ${
                        isKm ? "font-khmer" : ""
                      }`}
                    >
                      {isKm ? `គំរូទី ${i + 1}` : `Preset ${i + 1}`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p
                  className={`text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ក្បាច់សិលាចារឹកខាងលើ" : "Carved Pediment Motif"}
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "towers", km: "កំពូលប្រាំ", en: "5 Towers" },
                      { id: "lotus", km: "ផ្កាឈូក", en: "Lotus" },
                      { id: "naga", km: "នាគក្បាល ៧", en: "7-Naga" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.1);
                        setSteleMotif(m.id);
                      }}
                      className={`border py-2 text-center outline-none transition-colors focus:outline-none ${
                        isKm
                          ? "font-khmer text-[12px]"
                          : "font-display text-[10px] tracking-[0.16em] uppercase"
                      } ${
                        steleMotif === m.id
                          ? "border-[#f0c97a] bg-[#2a1f10] text-[#fff2d4]"
                          : "border-[#d6ab62]/20 bg-[#14100b] text-[#cbb89a]/75 hover:border-[#d6ab62]/50"
                      }`}
                    >
                      {isKm ? m.km : m.en}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadStele}
                className={`w-full border border-[#e6be72]/80 bg-[#2a1f10] px-5 py-3 text-[#fff2d4] transition-colors hover:bg-[#3a2a16] ${
                  isKm
                    ? "font-khmer text-[13px]"
                    : "font-display text-[10.5px] tracking-[0.2em] uppercase"
                }`}
              >
                {isKm ? "ទាញយកសិលាចារឹកថ្មភក់ HD (PNG)" : "Download Sandstone Stele (PNG)"}
              </button>

              {steleMsg && (
                <p
                  className={`border border-[#d6ab62]/40 bg-[#1b140c] px-4 py-2 text-[#f2d79d] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px]"
                  }`}
                >
                  {steleMsg}
                </p>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="border border-[#d6ab62]/30 bg-[#0b0907] p-2 shadow-[0_32px_90px_rgba(0,0,0,0.88)]">
                <canvas
                  ref={steleCanvasRef}
                  className="aspect-[1400/920] w-full"
                />
              </div>
              <p
                className={`mt-2.5 text-center text-[#a69274] ${
                  isKm
                    ? "font-khmer text-[11.5px]"
                    : "font-display text-[9.5px] tracking-[0.2em] uppercase"
                }`}
              >
                {isKm
                  ? "ផ្ទាំងសិលាចារឹកថ្មភក់ 1400×920 HD · ឆ្លាក់ពន្លឺជម្រៅពិតប្រាកដ"
                  : "1400×920 HD ENGRAVED ANGKOR SANDSTONE TABLET"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
