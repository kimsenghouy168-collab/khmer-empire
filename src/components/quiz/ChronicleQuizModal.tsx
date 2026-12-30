"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ChevronRight } from "lucide-react";
import {
  CHRONICLE_QUESTIONS,
  ROYAL_SEAL_PROFILES,
  RoyalSealProfile,
} from "@/data/chronicleQuizData";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface ChronicleQuizModalProps {
  open: boolean;
  lang: Language;
  onToggleLang: () => void;
  onClose: () => void;
}

export default function ChronicleQuizModal({
  open,
  lang,
  onToggleLang,
  onClose,
}: ChronicleQuizModalProps) {
  const [mode, setMode] = useState<"quiz" | "seal">("quiz");
  const [qIndex, setQIndex] = useState(0);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Collectible 9:16 Heritage Seal Card state
  const [visitorName, setVisitorName] = useState("");
  const [sealIdx, setSealIdx] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoCacheRef = useRef<Record<string, HTMLImageElement>>({});

  const isKm = lang === "km";
  const currentQ = CHRONICLE_QUESTIONS[qIndex];
  const activeSeal: RoyalSealProfile = ROYAL_SEAL_PROFILES[sealIdx] ?? ROYAL_SEAL_PROFILES[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSelectOption = (idx: number) => {
    if (chosenOpt !== null) return;
    setChosenOpt(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
      khmerAudio.playHoverChime(1.22);
    } else {
      khmerAudio.playHoverChime(0.84);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < CHRONICLE_QUESTIONS.length) {
      khmerAudio.playHoverChime(1.06);
      setQIndex((i) => i + 1);
      setChosenOpt(null);
    } else {
      setQuizCompleted(true);
      // Map final score to a distinguished Angkorian Royal Seal
      if (score >= 7) setSealIdx(0); // Temple Astronomer
      else if (score >= 5) setSealIdx(1); // Hydraulic Engineer
      else if (score >= 3) setSealIdx(2); // Royal Sculptor
      else setSealIdx(3); // Architect of Koh Ker
      khmerAudio.playMandalaPortal();
    }
  };

  const handleRestartQuiz = () => {
    khmerAudio.playHoverChime(1.0);
    setQIndex(0);
    setChosenOpt(null);
    setScore(0);
    setQuizCompleted(false);
    setMode("quiz");
  };

  /**
   * Render Collectible Fine-Art 1080x1920 9:16 Heritage Seal Card
   * Composites our verified 2K real archival temple photography into the upper frame
   * with museum-grade antique gold hairlines, lotus mandala engraving, and Khmer/Latin serif typography.
   */
  useEffect(() => {
    if (!open || mode !== "seal") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;

    const drawCard = (bgImg?: HTMLImageElement) => {
      if (cancelled) return;
      const W = 1080;
      const H = 1920;
      canvas.width = W;
      canvas.height = H;

      // 1. Deep obsidian museum base
      ctx.fillStyle = "#0b0907";
      ctx.fillRect(0, 0, W, H);

      // 2. Real 2K Temple Photograph in Upper Editorial Field (crisp, warm museum tonal grade)
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const photoH = 1020;
        const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
        const boxAspect = W / photoH;
        let sx = 0,
          sy = 0,
          sw = bgImg.naturalWidth,
          sh = bgImg.naturalHeight;
        if (imgAspect > boxAspect) {
          sw = bgImg.naturalHeight * boxAspect;
          sx = (bgImg.naturalWidth - sw) / 2;
        } else {
          sh = bgImg.naturalWidth / boxAspect;
          sy = (bgImg.naturalHeight - sh) / 2;
        }
        ctx.save();
        ctx.filter = "sepia(0.32) contrast(1.06) brightness(0.72)";
        ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, W, photoH);
        ctx.restore();

        // Seamless vertical fade into obsidian museum paper
        const fade = ctx.createLinearGradient(0, 0, 0, photoH + 40);
        fade.addColorStop(0, "rgba(11, 9, 7, 0.72)");
        fade.addColorStop(0.28, "rgba(11, 9, 7, 0.14)");
        fade.addColorStop(0.72, "rgba(11, 9, 7, 0.58)");
        fade.addColorStop(1, "#0b0907");
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, W, photoH + 40);
      }

      // 3. Soft upper-right golden museum gallery sheen
      const sheen = ctx.createRadialGradient(W * 0.88, 120, 30, W * 0.88, 120, 740);
      sheen.addColorStop(0, "rgba(232, 192, 118, 0.2)");
      sheen.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W, H);

      // 4. Fine Museum Print Double Hairline Frame
      ctx.strokeStyle = "rgba(214, 171, 98, 0.52)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(52, 52, W - 104, H - 104);

      ctx.strokeStyle = "rgba(214, 171, 98, 0.2)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(68, 68, W - 136, H - 136);

      // 5. Top Masthead
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(235, 206, 152, 0.9)";
      ctx.font = '500 24px "Cinzel", Georgia, serif';
      ctx.fillText("KHMER EMPIRE · 802 — 1431 CE", W / 2, 148);

      ctx.fillStyle = "#f5e5c6";
      ctx.font = '500 34px "Noto Serif Khmer", serif';
      ctx.fillText("ចក្រភពខ្មែរ · ត្រាបេតិកភណ្ឌអង្គរ", W / 2, 206);

      // 6. Precision Engraved Angkor Lotus Emblem Centered at Horizon (y = 890)
      ctx.save();
      ctx.translate(W / 2, 885);

      // Obsidian medallion plate behind emblem
      ctx.beginPath();
      ctx.arc(0, 0, 128, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(11, 9, 7, 0.92)";
      ctx.fill();
      ctx.strokeStyle = "rgba(224, 182, 108, 0.72)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 112, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(214, 171, 98, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 12 fine lotus petals
      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 12);
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.quadraticCurveTo(16, -68, 0, -98);
        ctx.quadraticCurveTo(-16, -68, 0, -34);
        ctx.strokeStyle = "rgba(235, 198, 130, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Inner 8-pointed royal lotus star
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8 - Math.PI / 2;
        const rad = i % 2 === 0 ? 44 : 20;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(214, 171, 98, 0.2)";
      ctx.fill();
      ctx.strokeStyle = "#f2cd82";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#fff1cf";
      ctx.fill();
      ctx.restore();

      // 7. Editorial Typography Block (Lower Obsidian Field)
      ctx.fillStyle = "#d6ab62";
      ctx.font = '500 22px "Cinzel", Georgia, serif';
      ctx.fillText(activeSeal.catalogCode, W / 2, 1085);

      const displayName =
        visitorName.trim() || (isKm ? "អ្នកស្នងមរតកអង្គរ" : "HEIR OF ANGKOR");
      ctx.fillStyle = "#faf0dc";
      ctx.font = '600 64px "Noto Serif Khmer", "Cinzel", serif';
      ctx.fillText(displayName, W / 2, 1185);

      // Subtle hairline divider
      const lineGrad = ctx.createLinearGradient(230, 1234, W - 230, 1234);
      lineGrad.addColorStop(0, "rgba(214,171,98,0)");
      lineGrad.addColorStop(0.5, "rgba(214,171,98,0.75)");
      lineGrad.addColorStop(1, "rgba(214,171,98,0)");
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(230, 1234);
      ctx.lineTo(W - 230, 1234);
      ctx.stroke();

      ctx.fillStyle = "#f0cb80";
      ctx.font = '500 44px "Noto Serif Khmer", "Cinzel", serif';
      ctx.fillText(activeSeal.title[lang], W / 2, 1318);

      ctx.fillStyle = "#cbb898";
      ctx.font = '400 28px "Noto Serif Khmer", "Cormorant Garamond", serif';
      ctx.fillText(`« ${activeSeal.motto[lang]} »`, W / 2, 1392);

      // Subtle bordered museum record strip (score or honorific)
      ctx.strokeStyle = "rgba(214, 171, 98, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(210, 1468, W - 420, 92);

      ctx.fillStyle = "#f3dfba";
      ctx.font = '500 26px "Noto Serif Khmer", "Cinzel", serif';
      const recordLine = quizCompleted
        ? isKm
          ? `ពិន្ទុប្រវត្តិសាស្ត្រអង្គរ · ${score} / ${CHRONICLE_QUESTIONS.length} · ${activeSeal.khmerHonorific}`
          : `CHRONICLE SCORE · ${score} / ${CHRONICLE_QUESTIONS.length} · ${activeSeal.khmerHonorific}`
        : `${activeSeal.eraLine[lang]}`;
      ctx.fillText(recordLine, W / 2, 1524);

      ctx.fillStyle = "#a99476";
      ctx.font = '400 25px "Noto Serif Khmer", serif';
      ctx.fillText(activeSeal.patronKing[lang], W / 2, 1638);

      // Museum Colophon Footer
      ctx.fillStyle = "rgba(214, 171, 98, 0.78)";
      ctx.font = '500 24px "Cinzel", Georgia, serif';
      ctx.fillText("KHMEREMPIRE.VERCEL.APP", W / 2, 1776);

      ctx.fillStyle = "rgba(191, 169, 137, 0.55)";
      ctx.font = '400 20px "Noto Serif Khmer", serif';
      ctx.fillText(
        isKm
          ? "សារមន្ទីរឌីជីថល 3D ចក្រភពខ្មែរ · ៨០២–១៤៣១"
          : "INTERACTIVE 3D DIGITAL MUSEUM OF THE KHMER EMPIRE",
        W / 2,
        1818
      );
    };

    const cached = photoCacheRef.current[activeSeal.backdropPhoto];
    if (cached && cached.complete) {
      drawCard(cached);
    } else {
      drawCard();
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        photoCacheRef.current[activeSeal.backdropPhoto] = img;
        drawCard(img);
      };
      img.src = activeSeal.backdropPhoto;
    }

    return () => {
      cancelled = true;
    };
  }, [open, mode, visitorName, activeSeal, lang, isKm, score, quizCompleted]);

  const handleDownloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    khmerAudio.playHoverChime(1.18);
    const link = document.createElement("a");
    link.download = `khmer-empire-seal-${activeSeal.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setStatusMsg(
      isKm
        ? "បានទាញយកត្រា 9:16 HD រួចរាល់ — អាចចែករំលែកលើ Facebook Story · TikTok · Telegram"
        : "1080×1920 Heritage Seal downloaded — ready for Stories, TikTok & Telegram."
    );
    window.setTimeout(() => setStatusMsg(""), 4500);
  };

  const handleShareCard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], "khmer-empire-seal.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: isKm ? "ត្រាបេតិកភណ្ឌចក្រភពខ្មែរ" : "Khmer Empire Heritage Seal",
            text: isKm
              ? `ខ្ញុំទទួលបានគោរមងារ «${activeSeal.title.km}» នៅលើសារមន្ទីរឌីជីថល 3D ចក្រភពខ្មែរ · https://khmerempire.vercel.app`
              : `I earned "${activeSeal.title.en}" at the 3D Khmer Empire Digital Museum · https://khmerempire.vercel.app`,
            files: [file],
          });
          return;
        }
      }
      handleDownloadCard();
    } catch {
      handleDownloadCard();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Khmer Empire Chronicle Challenge & Heritage Seal"
    >
      {/* Subtle Atmospheric Temple Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={activeSeal.backdropPhoto}
          alt=""
          aria-hidden="true"
          className="h-full w-full scale-105 object-cover opacity-[0.12] blur-sm saturate-50"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_75%_at_50%_40%,rgba(24,18,12,0.72)_0%,#080706_88%)]" />
      </div>

      {/* Top Editorial Header Bar (Zero Generic Icons, Unified Antique Gold & Sandstone) */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#d6ab62]/18 bg-[#0c0a07]/88 px-4 py-3.5 backdrop-blur-md sm:px-8 sm:py-4">
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e6be72]" />
          <h2
            className={`text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[14px] font-medium sm:text-[15.5px]"
                : "font-display text-[11.5px] tracking-[0.22em] uppercase sm:text-[13px]"
            }`}
          >
            {isKm ? "ល្បងប្រាជ្ញាសម័យអង្គរ & ត្រាបេតិកភណ្ឌ" : "CHRONICLE & ROYAL SEAL"}
          </h2>
        </div>

        {/* Mode Switcher (Center on Desktop) */}
        <div className="hidden items-center rounded-full border border-[#d6ab62]/28 bg-[#120e0a] p-0.5 md:flex">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.06);
              setMode("quiz");
            }}
            className={`rounded-full px-4 py-1 text-[11px] transition-colors ${
              mode === "quiz"
                ? "bg-[#2a1f10] text-[#fff1d4]"
                : "text-[#cbb89a]/70 hover:text-[#f5e7ce]"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.18em] uppercase"}>
              {isKm ? "ល្បងប្រាជ្ញាបាក់ឌុប (៨ សំណួរ)" : "Bac II Challenge (8 Questions)"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.14);
              setMode("seal");
            }}
            className={`rounded-full px-4 py-1 text-[11px] transition-colors ${
              mode === "seal"
                ? "bg-[#2a1f10] text-[#fff1d4]"
                : "text-[#cbb89a]/70 hover:text-[#f5e7ce]"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.18em] uppercase"}>
              {isKm ? "បង្កើតត្រាបេតិកភណ្ឌ 9:16" : "9:16 Heritage Seal Card"}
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
            aria-label="Close Chronicle Challenge"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#120e0a] text-[#f4e2be] transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10] sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Mode Switcher Strip */}
      <div className="relative z-20 flex shrink-0 justify-center border-b border-[#d6ab62]/14 bg-[#0c0a07]/85 px-4 py-2 md:hidden">
        <div className="flex w-full max-w-sm rounded-full border border-[#d6ab62]/28 bg-[#120e0a] p-0.5">
          <button
            type="button"
            onClick={() => setMode("quiz")}
            className={`flex-1 rounded-full py-1 text-center text-[11px] transition-colors ${
              mode === "quiz" ? "bg-[#2a1f10] text-[#fff1d4]" : "text-[#cbb89a]/70"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-wider uppercase"}>
              {isKm ? "ល្បងប្រាជ្ញាបាក់ឌុប" : "Bac II Quiz"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode("seal")}
            className={`flex-1 rounded-full py-1 text-center text-[11px] transition-colors ${
              mode === "seal" ? "bg-[#2a1f10] text-[#fff1d4]" : "text-[#cbb89a]/70"
            }`}
          >
            <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-wider uppercase"}>
              {isKm ? "ត្រាចែករំលែក 9:16" : "9:16 Seal Card"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Exhibition Chamber */}
      <div className="museum-scroll relative z-10 flex-1 touch-auto select-text overflow-y-auto px-4 py-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-10">
        {mode === "quiz" ? (
          !quizCompleted ? (
            <div className="mx-auto w-full max-w-3xl">
              {/* Top Minimal Progress Bar */}
              <div className="flex items-baseline justify-between gap-4">
                <p
                  className={`text-[#d6ab62] ${
                    isKm
                      ? "font-khmer text-[12px]"
                      : "font-display text-[10.5px] tracking-[0.26em] uppercase"
                  }`}
                >
                  {currentQ.chapter[lang]}
                </p>
                <span className="font-display text-[11px] tracking-[0.22em] text-[#bfa886] tabular-nums">
                  0{qIndex + 1} / 0{CHRONICLE_QUESTIONS.length} ·{" "}
                  {isKm ? `ពិន្ទុ ${score}` : `SCORE ${score}`}
                </span>
              </div>

              <div className="mt-3 h-[2px] w-full bg-[#241c13]">
                <div
                  className="h-full bg-gradient-to-r from-[#b8883b] to-[#f2cd82] transition-all duration-500"
                  style={{
                    width: `${((qIndex + 1) / CHRONICLE_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>

              {/* Editorial Question */}
              <h3
                className={`mt-7 text-[#faf0dc] ${
                  isKm
                    ? "font-khmer text-[20px] font-medium leading-[1.75] sm:text-[24px]"
                    : "font-editorial text-[26px] leading-snug sm:text-[31px]"
                }`}
              >
                {currentQ.question[lang]}
              </h3>

              {/* Options List (Pure Editorial Gold & Sandstone — Zero Harsh Red/Green) */}
              <div className="mt-6 space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isChosen = chosenOpt === idx;
                  const isRight = idx === currentQ.correctIndex;
                  const letter = ["I", "II", "III", "IV"][idx];

                  let cls =
                    "border-[#d6ab62]/22 bg-[#120e0a]/85 text-[#e6d5b7] hover:border-[#e6be72]/65 hover:bg-[#1d160e]";

                  if (chosenOpt !== null) {
                    if (isRight) {
                      cls =
                        "border-[#f2cd82] bg-[#2a1f10]/95 text-[#fff5dc] shadow-[0_0_24px_rgba(242,205,130,0.16)]";
                    } else if (isChosen && !isRight) {
                      cls =
                        "border-[#7a624a]/55 bg-[#18130e]/85 text-[#a18b70] line-through decoration-[#a18b70]/50";
                    } else {
                      cls = "border-[#d6ab62]/10 bg-[#0e0b08]/60 text-[#7d6c56]/55";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={chosenOpt !== null}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex w-full items-baseline justify-between gap-4 rounded-xl border px-5 py-4 text-left transition-all duration-300 ${cls}`}
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="w-6 shrink-0 font-display text-[11px] tracking-[0.16em] text-[#d6ab62]">
                          {letter}
                        </span>
                        <span
                          className={
                            isKm
                              ? "font-khmer text-[14.5px] leading-[1.75]"
                              : "text-[15px] leading-relaxed"
                          }
                        >
                          {opt[lang]}
                        </span>
                      </div>
                      {chosenOpt !== null && isRight && (
                        <span className="shrink-0 font-display text-[10px] tracking-[0.2em] text-[#f2cd82] uppercase">
                          {isKm ? "ត្រឹមត្រូវ" : "Correct"}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Historical Explanation & Bac II Key */}
              {chosenOpt !== null && (
                <div className="mt-6 border-l-2 border-[#e6be72] bg-[#14100b]/92 p-5 sm:p-6">
                  <p
                    className={`text-[#ede0c5] ${
                      isKm
                        ? "font-khmer text-[13.5px] leading-[1.9]"
                        : "font-editorial text-[18px] leading-relaxed"
                    }`}
                  >
                    {currentQ.explanation[lang]}
                  </p>
                  <p
                    className={`mt-2.5 text-[#d6ab62] ${
                      isKm ? "font-khmer text-[12px]" : "text-[12px] tracking-wide"
                    }`}
                  >
                    {currentQ.examNote[lang]}
                  </p>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className={`inline-flex items-center gap-2 border border-[#e6be72]/75 bg-[#261c0f] px-6 py-2.5 text-[#fff2d4] transition-colors hover:bg-[#352613] ${
                        isKm
                          ? "font-khmer text-[13px]"
                          : "font-display text-[10.5px] tracking-[0.22em] uppercase"
                      }`}
                    >
                      <span>
                        {qIndex + 1 < CHRONICLE_QUESTIONS.length
                          ? isKm
                            ? "សំណួរបន្ទាប់"
                            : "Next Question"
                          : isKm
                          ? "ទទួលត្រាបេតិកភណ្ឌរបស់អ្នក"
                          : "Claim Your Royal Seal"}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Editorial Completion Screen */
            <div className="mx-auto flex max-w-2xl flex-col items-center border border-[#d6ab62]/28 bg-[#0e0b08]/92 px-6 py-10 text-center sm:px-10 sm:py-12">
              <p className="font-display text-[10.5px] tracking-[0.3em] text-[#d6ab62] uppercase">
                {activeSeal.catalogCode}
              </p>
              <p className="mt-3 font-display text-[48px] font-normal leading-none text-[#faf0dc]">
                {score} <span className="text-[26px] text-[#d6ab62]/70">/ {CHRONICLE_QUESTIONS.length}</span>
              </p>
              <div className="my-5 h-[1px] w-28 bg-gradient-to-r from-transparent via-[#d6ab62] to-transparent" />
              <h3
                className={`text-[#f2cd82] ${
                  isKm
                    ? "font-khmer text-[24px] font-medium"
                    : "font-display text-[24px] tracking-[0.1em]"
                }`}
              >
                {activeSeal.title[lang]}
              </h3>
              <p
                className={`mt-3 max-w-lg text-[#dfd0b4]/90 ${
                  isKm
                    ? "font-khmer text-[14px] leading-[1.9]"
                    : "font-editorial text-[19px] leading-relaxed"
                }`}
              >
                {activeSeal.description[lang]}
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    khmerAudio.playHoverChime(1.16);
                    setMode("seal");
                  }}
                  className={`border border-[#e6be72]/80 bg-[#2a1f10] px-7 py-3 text-[#fff2d4] transition-colors hover:bg-[#3a2a16] ${
                    isKm
                      ? "font-khmer text-[13px]"
                      : "font-display text-[10.5px] tracking-[0.22em] uppercase"
                  }`}
                >
                  {isKm ? "បង្កើត & ទាញយកត្រា 9:16 របស់ខ្ញុំ" : "Personalize & Download 9:16 Seal"}
                </button>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className={`border border-[#d6ab62]/30 bg-transparent px-6 py-3 text-[#d5c3a4] transition-colors hover:border-[#e6be72] hover:text-white ${
                    isKm
                      ? "font-khmer text-[13px]"
                      : "font-display text-[10.5px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ល្បងប្រាជ្ញាម្តងទៀត" : "Retake Chronicle"}
                </button>
              </div>
            </div>
          )
        ) : (
          /* COLLECTIBLE 1080×1920 HERITAGE SEAL CARD STUDIO */
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Controls Panel */}
            <div className="space-y-6 border border-[#d6ab62]/22 bg-[#0f0c08]/92 p-6 sm:p-8 lg:col-span-6">
              <div>
                <p
                  className={`text-[#d6ab62] ${
                    isKm
                      ? "font-khmer text-[11.5px]"
                      : "font-display text-[10px] tracking-[0.28em] uppercase"
                  }`}
                >
                  {isKm ? "ត្រាបេតិកភណ្ឌសម្រាប់ STORY 9:16" : "COLLECTIBLE 9:16 STORY EDITION"}
                </p>
                <h3
                  className={`mt-1.5 text-[#faf0dc] ${
                    isKm
                      ? "font-khmer text-[22px] font-medium"
                      : "font-display text-[23px] tracking-[0.06em]"
                  }`}
                >
                  {isKm ? "ចារឈ្មោះរបស់អ្នកលើត្រាអង្គរ" : "Inscribe Your Angkorian Seal"}
                </h3>
              </div>

              <div>
                <label
                  htmlFor="seal-visitor-name"
                  className={`block text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.22em] uppercase"
                  }`}
                >
                  {isKm ? "ឈ្មោះរបស់អ្នក (ខ្មែរ ឬ អង់គ្លេស)" : "Your Name (Khmer or English)"}
                </label>
                <input
                  id="seal-visitor-name"
                  type="text"
                  maxLength={24}
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder={isKm ? "ឧទាហរណ៍៖ ហ៊ួយ គឹមសេង" : "e.g., Houy Kimseng"}
                  className={`mt-2 w-full border border-[#d6ab62]/35 bg-[#090705] px-4 py-3 text-[#faf0dc] placeholder-[#7d6c56] outline-none transition-colors focus:border-[#f0c97a] ${
                    isKm ? "font-khmer text-[15px]" : "text-[14.5px]"
                  }`}
                />
              </div>

              <div>
                <p
                  className={`text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.22em] uppercase"
                  }`}
                >
                  {isKm ? "ជ្រើសរើសត្រា និងផ្ទាំងប្រាសាទ" : "Select Royal Seal & Temple Plate"}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ROYAL_SEAL_PROFILES.map((profile, idx) => {
                    const active = idx === sealIdx;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => {
                          khmerAudio.playHoverChime(1.06 + idx * 0.05);
                          setSealIdx(idx);
                        }}
                        className={`border p-3.5 text-left transition-all ${
                          active
                            ? "border-[#f0c97a] bg-[#241a0e] text-[#fff2d4]"
                            : "border-[#d6ab62]/18 bg-[#130f0a] text-[#cbb898]/80 hover:border-[#d6ab62]/45"
                        }`}
                      >
                        <span className="block font-display text-[9px] tracking-[0.2em] text-[#d6ab62]">
                          {profile.catalogCode}
                        </span>
                        <span
                          className={`mt-1 block ${
                            isKm ? "font-khmer text-[13.5px] font-medium" : "font-display text-[12.5px]"
                          }`}
                        >
                          {profile.title[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p
                className={`border-l-2 border-[#d6ab62]/45 pl-3.5 text-[#d4c2a3]/88 ${
                  isKm ? "font-khmer text-[12.5px] leading-[1.8]" : "font-editorial text-[16.5px] leading-relaxed"
                }`}
              >
                {activeSeal.description[lang]}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className={`flex-1 border border-[#e6be72]/80 bg-[#2a1f10] px-5 py-3 text-[#fff2d4] transition-colors hover:bg-[#3b2b16] ${
                    isKm
                      ? "font-khmer text-[13px]"
                      : "font-display text-[10.5px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ទាញយករូបភាព 1080×1920 (PNG)" : "Download 1080×1920 PNG"}
                </button>
                <button
                  type="button"
                  onClick={handleShareCard}
                  className={`border border-[#d6ab62]/40 bg-[#14100b] px-5 py-3 text-[#ebd8b6] transition-colors hover:border-[#f0c97a] hover:text-white ${
                    isKm
                      ? "font-khmer text-[13px]"
                      : "font-display text-[10.5px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ចែករំលែក" : "Share"}
                </button>
              </div>

              {statusMsg && (
                <p
                  className={`border border-[#d6ab62]/40 bg-[#1b140c] px-4 py-2.5 text-[#f2d79d] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px]"
                  }`}
                >
                  {statusMsg}
                </p>
              )}
            </div>

            {/* Right Live HD 9:16 Preview */}
            <div className="flex flex-col items-center lg:col-span-6">
              <div className="border border-[#d6ab62]/35 bg-[#090806] p-2 shadow-[0_32px_90px_rgba(0,0,0,0.9)]">
                <canvas
                  ref={canvasRef}
                  className="h-[500px] w-[281px] sm:h-[560px] sm:w-[315px]"
                />
              </div>
              <p
                className={`mt-3 text-[#a99476] ${
                  isKm
                    ? "font-khmer text-[11.5px]"
                    : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                }`}
              >
                {isKm
                  ? "ទំហំ 1080×1920 · ល្អឥតខ្ចោះសម្រាប់ Facebook Story · TikTok · Telegram"
                  : "1080×1920 PRINT QUALITY · FACEBOOK STORY · TIKTOK · TELEGRAM"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
