"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  XCircle,
  Download,
  Share2,
  RotateCcw,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import {
  ANGKOR_ROLES,
  AngkorRole,
  BAC_II_QUESTIONS,
} from "@/data/heritagePlatformData";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface HeritageQuizModuleProps {
  lang: Language;
}

export default function HeritageQuizModule({ lang }: HeritageQuizModuleProps) {
  const [subMode, setSubMode] = useState<"quiz" | "card">("quiz");
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Shareable 9:16 Heritage Story Card state
  const [visitorName, setVisitorName] = useState("");
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [shareFeedback, setShareFeedback] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isKm = lang === "km";
  const question = BAC_II_QUESTIONS[qIndex];
  const activeRole: AngkorRole = ANGKOR_ROLES[selectedRoleIdx] ?? ANGKOR_ROLES[0];

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    const isCorrect = optIdx === question.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
      khmerAudio.playHoverChime(1.25);
    } else {
      khmerAudio.playHoverChime(0.8);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 < BAC_II_QUESTIONS.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setFinished(true);
      // Automatically map quiz score to a celebratory Angkorian Royal Role!
      const finalScore = score;
      if (finalScore >= 7) setSelectedRoleIdx(2); // Royal Temple Astronomer
      else if (finalScore >= 5) setSelectedRoleIdx(0); // Hydraulic Master
      else if (finalScore >= 3) setSelectedRoleIdx(1); // Royal Sculptor
      else setSelectedRoleIdx(3); // Tonle Sap Admiral
      khmerAudio.playMandalaPortal();
    }
  };

  const handleResetQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
  };

  // Render authentic high-res 1080x1920 antique-gold 9:16 Heritage Card for Facebook Stories / TikTok / Telegram!
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    // 1. Rich obsidian-sandstone radial background
    const bg = ctx.createRadialGradient(W * 0.55, H * 0.36, 80, W * 0.5, H * 0.5, H * 0.72);
    bg.addColorStop(0, "#352817");
    bg.addColorStop(0.5, "#17120c");
    bg.addColorStop(1, "#080705");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Soft upper-right warm volumetric glow
    const sun = ctx.createRadialGradient(W * 0.92, H * 0.06, 20, W * 0.92, H * 0.06, 780);
    sun.addColorStop(0, "rgba(245, 206, 132, 0.28)");
    sun.addColorStop(0.55, "rgba(214, 171, 98, 0.08)");
    sun.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    // 3. Double antique gold museum border frame
    ctx.strokeStyle = "rgba(214, 171, 98, 0.58)";
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    ctx.strokeStyle = "rgba(214, 171, 98, 0.24)";
    ctx.lineWidth = 2;
    ctx.strokeRect(76, 76, W - 152, H - 152);

    // Corner ornaments
    const corners = [
      [56, 56],
      [W - 56, 56],
      [56, H - 56],
      [W - 56, H - 56],
    ];
    ctx.fillStyle = "#e8bd6b";
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Top Brand Header
    ctx.textAlign = "center";
    ctx.fillStyle = "#d6ab62";
    ctx.font = '600 32px "Cinzel", Georgia, serif';
    ctx.fillText("KHMER EMPIRE · 802 — 1431 CE", W / 2, 168);

    ctx.fillStyle = "#f2dfb9";
    ctx.font = '500 42px "Noto Serif Khmer", serif';
    ctx.fillText("ចក្រភពខ្មែរ · អត្តសញ្ញាណមហានគរ", W / 2, 232);

    // 5. Sacred Angkorian Lotus Mandala Seal (Centerpiece)
    const cx = W / 2;
    const cy = 620;
    ctx.save();
    ctx.translate(cx, cy);

    // Outer engraved rings
    [255, 220, 170, 96].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? "rgba(235, 195, 118, 0.62)" : "rgba(214, 171, 98, 0.28)";
      ctx.lineWidth = idx === 0 ? 3.5 : 2;
      ctx.stroke();
    });

    // 16 sacred lotus petals
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 16);
      ctx.beginPath();
      ctx.moveTo(0, -100);
      ctx.quadraticCurveTo(26, -155, 0, -214);
      ctx.quadraticCurveTo(-26, -155, 0, -100);
      ctx.strokeStyle = "rgba(242, 206, 134, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Inner 8-pointed Angkor star
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8 - Math.PI / 2;
      const rad = i % 2 === 0 ? 84 : 38;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(232, 189, 107, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "#f2cd82";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Central glowing gem
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#ffdfa0";
    ctx.fill();
    ctx.restore();

    // 6. Visitor Name & Royal Title
    const displayName = visitorName.trim() || (isKm ? "កូនខ្មែរសម័យថ្មី" : "GUARDIAN OF ANGKOR");

    ctx.fillStyle = "rgba(214, 171, 98, 0.85)";
    ctx.font = '500 28px "Noto Serif Khmer", "Cinzel", serif';
    ctx.fillText(activeRole.eraBadge[lang], W / 2, 965);

    ctx.fillStyle = "#fff3d6";
    ctx.font = '700 66px "Noto Serif Khmer", "Cinzel", serif';
    ctx.fillText(displayName, W / 2, 1068);

    // Decorative gold hairline
    const gradLine = ctx.createLinearGradient(220, 1118, W - 220, 1118);
    gradLine.addColorStop(0, "rgba(214,171,98,0)");
    gradLine.addColorStop(0.5, "rgba(242,205,130,0.9)");
    gradLine.addColorStop(1, "rgba(214,171,98,0)");
    ctx.strokeStyle = gradLine;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(220, 1118);
    ctx.lineTo(W - 220, 1118);
    ctx.stroke();

    // Role Title
    ctx.fillStyle = "#f0c97a";
    ctx.font = '600 48px "Noto Serif Khmer", "Cinzel", serif';
    ctx.fillText(activeRole.title[lang], W / 2, 1204);

    ctx.fillStyle = "#d9c5a3";
    ctx.font = '400 34px "Noto Serif Khmer", serif';
    ctx.fillText(`« ${activeRole.motto[lang]} »`, W / 2, 1285);

    // Score Badge (if quiz played)
    ctx.fillStyle = "rgba(242, 205, 130, 0.14)";
    ctx.strokeStyle = "rgba(242, 205, 130, 0.5)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 260, 1365, 520, 128, 64);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffdfa0";
    ctx.font = '600 30px "Noto Serif Khmer", "Cinzel", serif';
    const badgeLine = finished
      ? isKm
        ? `ពិន្ទុប្រវត្តិសាស្ត្រអង្គរ · ${score} / ${BAC_II_QUESTIONS.length}`
        : `ANGKOR HISTORY SCORE · ${score} / ${BAC_II_QUESTIONS.length}`
      : isKm
      ? `គោរមងារ៖ ${activeRole.khmerRank}`
      : `ROYAL SEAL · ${activeRole.khmerRank}`;
    ctx.fillText(badgeLine, W / 2, 1440);

    // Patron King
    ctx.fillStyle = "#bfa782";
    ctx.font = '400 30px "Noto Serif Khmer", serif';
    ctx.fillText(activeRole.kingPatron[lang], W / 2, 1585);

    // Footer Site Branding (Organic Viral Loop)
    ctx.fillStyle = "rgba(214, 171, 98, 0.72)";
    ctx.font = '600 28px "Cinzel", Georgia, serif';
    ctx.fillText("KHMEREMPIRE.VERCEL.APP", W / 2, 1765);
    ctx.fillStyle = "rgba(214, 171, 98, 0.48)";
    ctx.font = '400 24px "Noto Serif Khmer", serif';
    ctx.fillText(
      isKm ? "សារមន្ទីរឌីជីថល 3D ចក្រភពខ្មែរ · ស្វែងយល់ និងចែករំលែក" : "INTERACTIVE 3D KHMER EMPIRE HERITAGE ARCHIVE",
      W / 2,
      1812
    );
  }, [visitorName, activeRole, lang, isKm, score, finished, subMode]);

  const handleDownloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    khmerAudio.playHoverChime(1.2);
    const link = document.createElement("a");
    link.download = `khmer-empire-${activeRole.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setShareFeedback(
      isKm
        ? "បានទាញយកកាត 9:16 រួចរាល់! អាចផុសលើ Facebook Story / TikTok / Telegram បានភ្លាមៗ"
        : "9:16 Story Card downloaded! Ready for Facebook Story, TikTok & Telegram."
    );
    window.setTimeout(() => setShareFeedback(""), 4500);
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], "khmer-empire-card.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: isKm ? "ចក្រភពខ្មែរ — កាតបេតិកភណ្ឌរបស់ខ្ញុំ" : "Khmer Empire — My Heritage Seal",
            text: isKm
              ? `ខ្ញុំទទួលបានគោរមងារ «${activeRole.title.km}» នៅលើសារមន្ទីរ 3D ចក្រភពខ្មែរ! សាកល្បងនៅ https://khmerempire.vercel.app`
              : `I earned "${activeRole.title.en}" on the 3D Khmer Empire Digital Museum! Try it at https://khmerempire.vercel.app`,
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

  return (
    <div className="flex flex-col gap-5">
      {/* Top Header + Sub-Mode Tabs */}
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
              ? "០៤ — ល្បងប្រាជ្ញាប្រវត្តិសាស្ត្របាក់ឌុប & បង្កើតកាតបេតិកភណ្ឌ 9:16"
              : "04 — BAC II HISTORY CHALLENGE & SHAREABLE 9:16 HERITAGE CARD"}
          </p>
          <h2
            className={`mt-1 text-[#f6e8cc] ${
              isKm
                ? "font-khmer text-[22px] font-medium sm:text-[26px]"
                : "font-display text-[22px] tracking-[0.08em] sm:text-[28px]"
            }`}
          >
            {subMode === "quiz"
              ? isKm
                ? "ល្បងប្រាជ្ញាសម័យអង្គរ (ត្រៀមប្រឡងបាក់ឌុប & ចំណេះដឹងទូទៅ)"
                : "Angkor Empire Mastery Challenge"
              : isKm
              ? "បង្កើតកាតគោរមងារអង្គរសម្រាប់ Facebook / TikTok Story"
              : "Create Your Antique-Gold Angkor Story Card"}
          </h2>
        </div>

        <div className="inline-flex rounded-full border border-[#d6ab62]/30 bg-[#14100b] p-1">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.06);
              setSubMode("quiz");
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"
            } ${
              subMode === "quiz"
                ? "bg-[#2e2212] text-[#fff0cf]"
                : "text-[#cbb89a]/70 hover:text-[#f2e2c4]"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 text-[#e6be72]" />
            <span>{isKm ? "ល្បងប្រាជ្ញាបាក់ឌុប" : "Bac II Quiz"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              khmerAudio.playHoverChime(1.12);
              setSubMode("card");
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] transition-all ${
              isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"
            } ${
              subMode === "card"
                ? "bg-[#2e2212] text-[#fff0cf]"
                : "text-[#cbb89a]/70 hover:text-[#f2e2c4]"
            }`}
          >
            <Award className="h-3.5 w-3.5 text-[#e6be72]" />
            <span>{isKm ? "កាតចែករំលែក 9:16" : "9:16 Story Card"}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-MODE A: BAC II HISTORY QUIZ                                   */}
      {/* ================================================================= */}
      {subMode === "quiz" ? (
        !finished ? (
          <div className="mx-auto w-full max-w-3xl rounded-2xl border border-[#d6ab62]/25 bg-[#14100b] p-5 sm:p-7">
            {/* Progress Row */}
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full border border-[#d6ab62]/30 bg-[#22190e] px-3 py-1 text-[11px] text-[#e8c37a]">
                <span className={isKm ? "font-khmer" : "font-display tracking-wider uppercase"}>
                  {question.topic[lang]}
                </span>
              </span>
              <span className="font-display text-[12px] tracking-[0.2em] text-[#cbb89a]/80 tabular-nums">
                {qIndex + 1} / {BAC_II_QUESTIONS.length} · {isKm ? `ពិន្ទុ ${score}` : `SCORE ${score}`}
              </span>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#241b11]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b8893c] to-[#f6d794] transition-all duration-500"
                style={{ width: `${((qIndex + 1) / BAC_II_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <h3
              className={`mt-5 text-[#fff1d4] ${
                isKm
                  ? "font-khmer text-[18px] leading-[1.7] font-medium sm:text-[21px]"
                  : "font-display text-[19px] leading-snug sm:text-[22px]"
              }`}
            >
              {question.question[lang]}
            </h3>

            {/* Options */}
            <div className="mt-5 grid grid-cols-1 gap-2.5">
              {question.options.map((opt, idx) => {
                const isChosen = selectedOpt === idx;
                const isRight = idx === question.correctIndex;
                let style =
                  "border-[#d6ab62]/22 bg-[#1a140d] text-[#e5d3b4] hover:border-[#e6be72]/60 hover:bg-[#241b11]";

                if (selectedOpt !== null) {
                  if (isRight) {
                    style =
                      "border-[#7ad19f] bg-[#13261c] text-[#dff7e8]";
                  } else if (isChosen && !isRight) {
                    style =
                      "border-[#d97b66] bg-[#2a1612] text-[#f7d5ce]";
                  } else {
                    style =
                      "border-[#d6ab62]/12 bg-[#120e0a] text-[#9b896e]/60";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOpt !== null}
                    onClick={() => handleAnswer(idx)}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${style}`}
                  >
                    <span
                      className={
                        isKm ? "font-khmer text-[14px] leading-[1.7]" : "text-[14px]"
                      }
                    >
                      <strong className="mr-2 font-display text-[#e6be72]">
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {opt[lang]}
                    </span>
                    {selectedOpt !== null && isRight && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7ad19f]" />
                    )}
                    {selectedOpt !== null && isChosen && !isRight && (
                      <XCircle className="h-5 w-5 shrink-0 text-[#d97b66]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation + Next */}
            {selectedOpt !== null && (
              <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#d6ab62]/30 bg-[#1e170e] p-4 sm:flex-row sm:items-center">
                <p
                  className={`text-[#ebd9ba] ${
                    isKm ? "font-khmer text-[13px] leading-[1.8]" : "text-[13px] leading-relaxed"
                  }`}
                >
                  <Sparkles className="mr-1.5 inline h-4 w-4 text-[#f0c97a]" />
                  {question.explanation[lang]}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className={`shrink-0 rounded-full border border-[#f0c97a] bg-[#2e2212] px-5 py-2 text-[#fff0cf] transition-colors hover:bg-[#3e2e18] ${
                    isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                  }`}
                >
                  {qIndex + 1 < BAC_II_QUESTIONS.length
                    ? isKm
                      ? "សំណួរបន្ទាប់ →"
                      : "Next Question →"
                    : isKm
                    ? "មើលលទ្ធផល & ទទួលកាត"
                    : "See Rank & Get Card"}
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Quiz Completion Summary -> 1-Click to Share Card */
          <div className="mx-auto flex w-full max-w-2xl flex-col items-center rounded-2xl border border-[#e6be72]/45 bg-[#17120c] p-6 text-center sm:p-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#f0c97a]/70 bg-[#2a1f10] text-[#ffdfa0]">
              <Award className="h-8 w-8" />
            </div>
            <p className="mt-4 font-display text-[11px] tracking-[0.26em] text-[#d6ab62] uppercase">
              {isKm ? "លទ្ធផលប្រវត្តិសាស្ត្រអង្គរ" : "ANGKOR MASTERY COMPLETE"}
            </p>
            <h3 className="mt-1 font-display text-[36px] text-[#fff1d4]">
              {score} / {BAC_II_QUESTIONS.length}
            </h3>
            <p
              className={`mt-2 text-[#f0c97a] ${
                isKm ? "font-khmer text-[18px] font-medium" : "font-display text-[18px]"
              }`}
            >
              {activeRole.title[lang]}
            </p>
            <p
              className={`mt-2 max-w-lg text-[#d4c2a3] ${
                isKm ? "font-khmer text-[13.5px] leading-[1.8]" : "text-[13.5px]"
              }`}
            >
              {activeRole.description[lang]}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.15);
                  setSubMode("card");
                }}
                className={`flex items-center gap-2 rounded-full border border-[#f0c97a] bg-[#2f2211] px-6 py-2.5 text-[#fff1d4] shadow-lg transition-colors hover:bg-[#3f2e17] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                }`}
              >
                <Share2 className="h-4 w-4 text-[#f0c97a]" />
                <span>{isKm ? "បង្កើត & ទាញយកកាត 9:16 របស់ខ្ញុំ" : "Generate My 9:16 Story Card"}</span>
              </button>
              <button
                type="button"
                onClick={handleResetQuiz}
                className={`flex items-center gap-2 rounded-full border border-[#d6ab62]/35 bg-[#1a140d] px-5 py-2.5 text-[#d8c6a8] transition-colors hover:border-[#f0c97a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.16em] uppercase"
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isKm ? "សាកល្បងម្តងទៀត" : "Retry Quiz"}</span>
              </button>
            </div>
          </div>
        )
      ) : (
        /* ================================================================= */
        /* SUB-MODE B: 1-TAP 9:16 ANTIQUE-GOLD STORY CARD GENERATOR          */
        /* ================================================================= */
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#d6ab62]/25 bg-[#14100b] p-5 lg:col-span-6">
            <div>
              <label
                htmlFor="heritage-name-input"
                className={`block text-[#e8c37a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm ? "១. បញ្ចូលឈ្មោះរបស់អ្នក (ខ្មែរ ឬ អង់គ្លេស)" : "1. Enter Your Name (Khmer or English)"}
              </label>
              <input
                id="heritage-name-input"
                type="text"
                maxLength={26}
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder={isKm ? "ឧទាហរណ៍៖ គឹម សេងហ៊ួយ" : "e.g., Kimseng / គឹម សេងហ៊ួយ"}
                className={`mt-2 w-full rounded-xl border border-[#d6ab62]/35 bg-[#0e0b08] px-4 py-3 text-[#fff0cf] placeholder-[#8f7c61] outline-none transition-colors focus:border-[#f0c97a] ${
                  isKm ? "font-khmer text-[15px]" : "text-[14px]"
                }`}
              />
            </div>

            <div>
              <p
                className={`text-[#e8c37a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm ? "២. ជ្រើសរើសតួនាទីសម័យអង្គររបស់អ្នក" : "2. Choose Your Angkorian Royal Role"}
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ANGKOR_ROLES.map((role, idx) => {
                  const active = idx === selectedRoleIdx;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.06 + idx * 0.05);
                        setSelectedRoleIdx(idx);
                      }}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        active
                          ? "border-[#f0c97a] bg-[#2a1f10] text-[#fff0cf]"
                          : "border-[#d6ab62]/20 bg-[#19130c] text-[#cbb89a]/80 hover:border-[#d6ab62]/50"
                      }`}
                    >
                      <span
                        className={`block font-medium ${
                          isKm ? "font-khmer text-[13px]" : "font-display text-[12px]"
                        }`}
                      >
                        {role.title[lang]}
                      </span>
                      <span className="mt-0.5 block font-khmer text-[11px] text-[#d6ab62]/85">
                        {role.khmerRank}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#d6ab62]/20 bg-[#1a140c] p-3.5">
              <p
                className={`text-[#ebd8b7] ${
                  isKm ? "font-khmer text-[12.5px] leading-[1.8]" : "text-[12.5px] leading-relaxed"
                }`}
              >
                {activeRole.description[lang]}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadCard}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full border border-[#f0c97a] bg-[#2f2211] px-5 py-3 text-[#fff1d4] shadow-lg transition-colors hover:bg-[#3f2e17] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.16em] uppercase"
                }`}
              >
                <Download className="h-4 w-4 text-[#f0c97a]" />
                <span>{isKm ? "ទាញយករូបភាព 9:16 (PNG)" : "Download 9:16 Card (PNG)"}</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className={`flex items-center justify-center gap-2 rounded-full border border-[#d6ab62]/45 bg-[#1b150d] px-5 py-3 text-[#f2dfbc] transition-colors hover:border-[#f0c97a] ${
                  isKm ? "font-khmer text-[13px]" : "font-display text-[11px] tracking-[0.16em] uppercase"
                }`}
              >
                <Share2 className="h-4 w-4 text-[#e6be72]" />
                <span>{isKm ? "ចែករំលែក" : "Share"}</span>
              </button>
            </div>

            {shareFeedback && (
              <p
                className={`rounded-lg border border-[#7ad19f]/40 bg-[#12241a] px-3.5 py-2 text-[#a8ecc5] ${
                  isKm ? "font-khmer text-[12px]" : "text-[12px]"
                }`}
              >
                {shareFeedback}
              </p>
            )}
          </div>

          {/* Live 9:16 Canvas Preview */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#e6be72]/45 bg-[#090806] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
              <canvas
                ref={canvasRef}
                className="h-[460px] w-[259px] rounded-xl sm:h-[520px] sm:w-[292px]"
              />
            </div>
            <span
              className={`mt-2.5 text-[#bfa886]/75 ${
                isKm ? "font-khmer text-[11.5px]" : "text-[10.5px] tracking-[0.18em] uppercase"
              }`}
            >
              {isKm
                ? "ទំហំ 1080×1920 HD · ល្អឥតខ្ចោះសម្រាប់ Facebook Story · TikTok · Telegram"
                : "1080×1920 HD · Ready for Facebook Story, TikTok & Telegram"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
