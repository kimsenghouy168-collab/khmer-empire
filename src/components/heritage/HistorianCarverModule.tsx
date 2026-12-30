"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MessageSquareText,
  Send,
  Sparkles,
  Download,
  Stamp,
  ArrowRight,
} from "lucide-react";
import {
  HISTORIAN_KB,
  HeritageTabId,
  HistorianEntry,
} from "@/data/heritagePlatformData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface HistorianCarverModuleProps {
  lang: Language;
  onJumpTab: (tab: HeritageTabId) => void;
  onOpen3DMonument: (id: MonumentId) => void;
}

interface ChatItem {
  id: string;
  query: string;
  entry: HistorianEntry;
}

function findBestHistorianMatch(query: string): HistorianEntry {
  const q = query.toLowerCase().trim();
  let best = HISTORIAN_KB[0];
  let bestScore = -1;

  for (const entry of HISTORIAN_KB) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw.toLowerCase())) {
        score += kw.length >= 4 ? 3 : 2;
      }
    }
    if (entry.question.km.toLowerCase().includes(q) || entry.question.en.toLowerCase().includes(q)) {
      score += 5;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return best;
}

export default function HistorianCarverModule({
  lang,
  onJumpTab,
  onOpen3DMonument,
}: HistorianCarverModuleProps) {
  const [subMode, setSubMode] = useState<"historian" | "stele">("historian");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<ChatItem[]>([
    {
      id: "welcome-1",
      query: lang === "km" ? HISTORIAN_KB[0].question.km : HISTORIAN_KB[0].question.en,
      entry: HISTORIAN_KB[0],
    },
  ]);

  // Ancient Sandstone Stele Carver state
  const [steleName, setSteleName] = useState("");
  const [steleBlessing, setSteleBlessing] = useState("");
  const [steleMotif, setSteleMotif] = useState<"lotus" | "towers" | "naga">("towers");
  const steleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const isKm = lang === "km";

  const handleAsk = (customQuestion?: string) => {
    const q = (customQuestion ?? input).trim();
    if (!q) return;
    khmerAudio.playHoverChime(1.12);
    const match = findBestHistorianMatch(q);
    setHistory((prev) => [
      {
        id: `${Date.now()}`,
        query: q,
        entry: match,
      },
      ...prev.slice(0, 5),
    ]);
    if (!customQuestion) setInput("");
  };

  // Render Chiseled Angkorian Sandstone Stele Tablet (1200x800 HD PNG)
  useEffect(() => {
    const canvas = steleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1200;
    const H = 800;
    canvas.width = W;
    canvas.height = H;

    // 1. Weathered Angkorian Sandstone Base Gradient
    const base = ctx.createRadialGradient(W * 0.48, H * 0.35, 60, W * 0.5, H * 0.5, W * 0.72);
    base.addColorStop(0, "#4e3e2b");
    base.addColorStop(0.55, "#2f2419");
    base.addColorStop(1, "#18120c");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle procedural sandstone mineral grain
    for (let i = 0; i < 4200; i++) {
      const gx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const gy = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const x = Math.abs(gx) * W;
      const y = Math.abs(gy) * H;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,228,175,0.045)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(x, y, 2, 2);
    }

    // 3. Chiseled Stone Stele Double Recessed Frame
    ctx.strokeStyle = "rgba(20,14,8,0.85)";
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.strokeStyle = "rgba(232,193,122,0.52)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    ctx.strokeStyle = "rgba(214,171,98,0.25)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // 4. Engraved Top Emblem (Angkor 5-Towers / Lotus / Naga Arch)
    ctx.save();
    ctx.translate(W / 2, 168);
    ctx.strokeStyle = "#e6be72";
    ctx.fillStyle = "rgba(230,190,114,0.18)";
    ctx.lineWidth = 2.4;

    if (steleMotif === "towers") {
      // Minimalist engraved 5-tower Angkor crown
      ctx.beginPath();
      ctx.moveTo(-110, 40);
      ctx.lineTo(-92, 8);
      ctx.lineTo(-74, 40);
      ctx.moveTo(-62, 40);
      ctx.lineTo(-42, -10);
      ctx.lineTo(-22, 40);
      ctx.moveTo(-26, 40);
      ctx.lineTo(0, -42);
      ctx.lineTo(26, 40);
      ctx.moveTo(22, 40);
      ctx.lineTo(42, -10);
      ctx.lineTo(62, 40);
      ctx.moveTo(74, 40);
      ctx.lineTo(92, 8);
      ctx.lineTo(110, 40);
      ctx.moveTo(-135, 42);
      ctx.lineTo(135, 42);
      ctx.stroke();
    } else if (steleMotif === "lotus") {
      for (let i = -3; i <= 3; i++) {
        ctx.save();
        ctx.rotate(i * 0.24);
        ctx.beginPath();
        ctx.moveTo(0, 32);
        ctx.quadraticCurveTo(18, -8, 0, -46);
        ctx.quadraticCurveTo(-18, -8, 0, 32);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Seven-headed Naga sacred arch
      ctx.beginPath();
      ctx.arc(0, 34, 62, Math.PI, 0);
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        const ang = -Math.PI / 2 + i * 0.36;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 62, 34 + Math.sin(ang) * 62, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    // 5. Chiseled Text Helper (embossed shadow + sandstone highlight)
    const drawChiseled = (text: string, y: number, font: string, color: string) => {
      ctx.textAlign = "center";
      ctx.font = font;
      ctx.fillStyle = "rgba(8, 5, 3, 0.88)";
      ctx.fillText(text, W / 2 + 2, y + 3);
      ctx.fillStyle = color;
      ctx.fillText(text, W / 2, y);
    };

    drawChiseled(
      "សិលាចារឹកចក្រភពខ្មែរ · ANGKOR STONE STELE",
      274,
      '500 22px "Noto Serif Khmer", "Cinzel", serif',
      "rgba(232, 193, 122, 0.82)"
    );

    const engravedName =
      steleName.trim() || (isKm ? "កូនខ្មែរស្នងមរតកអង្គរ" : "HEIR OF ANGKOR");
    drawChiseled(
      engravedName,
      415,
      '700 68px "Noto Serif Khmer", "Cinzel", serif',
      "#f7e4bc"
    );

    // Engraved divider
    ctx.strokeStyle = "rgba(232, 193, 122, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 466);
    ctx.lineTo(W - 260, 466);
    ctx.stroke();

    const engravedBlessing =
      steleBlessing.trim() ||
      (isKm
        ? "សូមសិរីមង្គល ប្រាជ្ញាញាណ និងសន្តិភាពស្ថិតស្ថេរជាអមតៈ"
        : "May wisdom, strength, and eternal peace endure like sandstone.");
    drawChiseled(
      engravedBlessing,
      542,
      '400 32px "Noto Serif Khmer", Georgia, serif',
      "#e2cda6"
    );

    drawChiseled(
      "គ.ស. ៨០២ — ១៤៣១ · KHMEREMPIRE.VERCEL.APP",
      688,
      '500 20px "Noto Serif Khmer", "Cinzel", serif',
      "rgba(214, 171, 98, 0.65)"
    );
  }, [steleName, steleBlessing, steleMotif, isKm, subMode]);

  const handleDownloadStele = () => {
    const canvas = steleCanvasRef.current;
    if (!canvas) return;
    khmerAudio.playHoverChime(1.18);
    const a = document.createElement("a");
    a.download = "khmer-empire-stone-stele.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Switcher */}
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
              ? "០៦ — អ្នកប្រវត្តិសាស្ត្រអង្គរ & ការឆ្លាក់ឈ្មោះលើសិលាចារឹកថ្មភក់"
              : "06 — KHMER HISTORIAN Q&A & ANCIENT SANDSTONE STELE CARVER"}
          </p>
          <h2
            className={`mt-1 text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[22px] font-medium sm:text-[26px]"
                : "font-display text-[22px] tracking-[0.08em] sm:text-[28px]"
            }`}
          >
            {subMode === "historian"
              ? isKm
                ? "សួរចម្លើយប្រវត្តិសាស្ត្រអង្គរ (ខ្មែរ & អង់គ្លេស)"
                : "Ask the Angkor Historian (Khmer & English)"
              : isKm
              ? "ឆ្លាក់ឈ្មោះ និងពាក្យជូនពររបស់អ្នកលើសិលាចារឹកថ្មភក់អង្គរ"
              : "Carve Your Name into an Angkorian Sandstone Stele"}
          </h2>
        </div>

        <div className="inline-flex rounded-full border border-[#d6ab62]/30 bg-[#14100b] p-1">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.06);
              setSubMode("historian");
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"
            } ${
              subMode === "historian"
                ? "bg-[#2e2212] text-[#fff0cf]"
                : "text-[#cbb89a]/70 hover:text-[#f2e2c4]"
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5 text-[#e6be72]" />
            <span>{isKm ? "សួរអ្នកប្រវត្តិសាស្ត្រ" : "Ask Historian"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.12);
              setSubMode("stele");
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"
            } ${
              subMode === "stele"
                ? "bg-[#2e2212] text-[#fff0cf]"
                : "text-[#cbb89a]/70 hover:text-[#f2e2c4]"
            }`}
          >
            <Stamp className="h-3.5 w-3.5 text-[#e6be72]" />
            <span>{isKm ? "ឆ្លាក់សិលាចារឹកថ្ម" : "Carve Stone Stele"}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-MODE A: BILINGUAL KHMER HISTORIAN Q&A                         */}
      {/* ================================================================= */}
      {subMode === "historian" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Quick Suggested Questions */}
          <div className="flex flex-col gap-2.5 rounded-2xl border border-[#d6ab62]/22 bg-[#14100b] p-4 lg:col-span-4">
            <p
              className={`text-[#e6be72] ${
                isKm ? "font-khmer text-[12.5px] font-medium" : "font-display text-[10.5px] tracking-[0.2em] uppercase"
              }`}
            >
              {isKm ? "សំណួរពេញនិយម (ចុចដើម្បីសួរភ្លាម)" : "POPULAR QUESTIONS"}
            </p>
            {HISTORIAN_KB.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAsk(item.question[lang])}
                className={`rounded-xl border border-[#d6ab62]/20 bg-[#1a140d] px-3.5 py-2.5 text-left text-[#e8d6b6] transition-all hover:border-[#f0c97a]/65 hover:bg-[#241b11] ${
                  isKm ? "font-khmer text-[12.5px] leading-[1.65]" : "text-[12.5px]"
                }`}
              >
                {item.question[lang]}
              </button>
            ))}
          </div>

          {/* Search Input & Verified Historical Responses */}
          <div className="flex flex-col gap-4 lg:col-span-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex items-center gap-2 rounded-full border border-[#d6ab62]/40 bg-[#14100b] p-1.5 pl-4 focus-within:border-[#f0c97a]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isKm
                    ? "សួរអំពីអង្គរវត្ត បាយ័ន កោះកេរ្តិ៍ ត្រៀមបាក់ឌុប ឬរតនសម្បត្តិវិលត្រឡប់..."
                    : "Ask about Angkor Wat, Bayon, Koh Ker, Bac II essays, water engineering..."
                }
                className={`w-full bg-transparent text-[#fff1d4] placeholder-[#8f7c61] outline-none ${
                  isKm ? "font-khmer text-[13.5px]" : "text-[13.5px]"
                }`}
              />
              <button
                type="submit"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f0c97a]/70 bg-[#2e2211] text-[#ffdfa0] transition-colors hover:bg-[#3e2e18]"
                aria-label="Ask Historian"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {/* Answers Stream */}
            <div className="space-y-4">
              {history.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#d6ab62]/25 bg-[#15110c] p-5"
                >
                  <p
                    className={`text-[#f0c97a] ${
                      isKm ? "font-khmer text-[14px] font-medium" : "font-display text-[14px]"
                    }`}
                  >
                    Q: {item.query}
                  </p>
                  <p
                    className={`mt-3 whitespace-pre-line text-[#e6d5b7] ${
                      isKm ? "font-khmer text-[13.5px] leading-[1.9]" : "text-[13.5px] leading-relaxed"
                    }`}
                  >
                    {item.entry.answer[lang]}
                  </p>

                  {item.entry.keyFacts.length > 0 && (
                    <div className="mt-3.5 space-y-1.5 rounded-xl border border-[#d6ab62]/18 bg-[#1d160e] p-3.5">
                      {item.entry.keyFacts.map((fact, idx) => (
                        <p
                          key={idx}
                          className={`flex items-start gap-2 text-[#dcc8a6] ${
                            isKm ? "font-khmer text-[12.5px] leading-[1.75]" : "text-[12.5px]"
                          }`}
                        >
                          <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
                          <span>{fact[lang]}</span>
                        </p>
                      ))}
                    </div>
                  )}

                  {item.entry.action && (
                    <button
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.12);
                        if (item.entry.action?.monumentId) {
                          onOpen3DMonument(item.entry.action.monumentId);
                        } else if (item.entry.action?.tab) {
                          onJumpTab(item.entry.action.tab);
                        }
                      }}
                      className={`mt-4 inline-flex items-center gap-2 rounded-full border border-[#e6be72]/60 bg-[#2a1f10] px-4 py-1.5 text-[#fff0cf] transition-colors hover:bg-[#3a2a16] ${
                        isKm ? "font-khmer text-[12px]" : "font-display text-[10px] tracking-[0.16em] uppercase"
                      }`}
                    >
                      <span>{item.entry.action.label[lang]}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* SUB-MODE B: INTERACTIVE SANDSTONE STELE INSCRIPTION CARVER        */
        /* ================================================================= */
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 rounded-2xl border border-[#d6ab62]/25 bg-[#14100b] p-5 lg:col-span-5">
            <div>
              <label
                htmlFor="stele-name"
                className={`block text-[#e8c37a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm ? "ឈ្មោះឆ្លាក់លើសិលាចារឹក" : "Name to Carve in Stone"}
              </label>
              <input
                id="stele-name"
                type="text"
                maxLength={28}
                value={steleName}
                onChange={(e) => setSteleName(e.target.value)}
                placeholder={isKm ? "ឧទាហរណ៍៖ ហ៊ួយ គឹមសេង" : "e.g., Houy Kimseng"}
                className={`mt-2 w-full rounded-xl border border-[#d6ab62]/35 bg-[#0e0b08] px-4 py-2.5 text-[#fff0cf] placeholder-[#8f7c61] outline-none focus:border-[#f0c97a] ${
                  isKm ? "font-khmer text-[15px]" : "text-[14px]"
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="stele-blessing"
                className={`block text-[#e8c37a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm ? "ពាក្យប្រសិទ្ធី ឬសារអមតៈ" : "Ancient Blessing or Inscription"}
              </label>
              <input
                id="stele-blessing"
                type="text"
                maxLength={54}
                value={steleBlessing}
                onChange={(e) => setSteleBlessing(e.target.value)}
                placeholder={
                  isKm
                    ? "សូមសិរីមង្គល ប្រាជ្ញាញាណ និងសន្តិភាពស្ថិតស្ថេរជាអមតៈ"
                    : "May wisdom and peace endure like sandstone"
                }
                className={`mt-2 w-full rounded-xl border border-[#d6ab62]/35 bg-[#0e0b08] px-4 py-2.5 text-[#fff0cf] placeholder-[#8f7c61] outline-none focus:border-[#f0c97a] ${
                  isKm ? "font-khmer text-[13.5px]" : "text-[13.5px]"
                }`}
              />
            </div>

            <div>
              <p
                className={`text-[#e8c37a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm ? "ក្បាច់សិលាចារឹកខាងលើ" : "Sacred Crown Emblem"}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "towers", km: "កំពូលអង្គរ ៥", en: "5 Towers" },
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
                    className={`rounded-xl border py-2 text-[12px] transition-all ${
                      isKm ? "font-khmer" : "font-display text-[10.5px] tracking-wider uppercase"
                    } ${
                      steleMotif === m.id
                        ? "border-[#f0c97a] bg-[#2c2011] text-[#fff0cf]"
                        : "border-[#d6ab62]/22 bg-[#1a140d] text-[#cbb89a]/75"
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
              className={`mt-2 flex items-center justify-center gap-2 rounded-full border border-[#f0c97a] bg-[#2f2211] px-5 py-3 text-[#fff1d4] shadow-lg transition-colors hover:bg-[#3f2e17] ${
                isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.16em] uppercase"
              }`}
            >
              <Download className="h-4 w-4 text-[#f0c97a]" />
              <span>{isKm ? "ទាញយកសិលាចារឹកថ្មភក់ (PNG)" : "Download Sandstone Stele (PNG)"}</span>
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#e6be72]/40 bg-[#0b0906] p-2 shadow-2xl">
              <canvas
                ref={steleCanvasRef}
                className="aspect-[3/2] w-full rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
