"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronRight, Sparkles, Download } from "lucide-react";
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

type StoneFinish = "kulen" | "pink" | "bayon" | "bronze";
type CarvingStyle = "incised" | "gilded";

interface StelePlateSpec {
  id: StoneFinish;
  imageUrl: string;
  title: { km: string; en: string };
  pedimentLabel: { km: string; en: string };
  /** Exact pixel coordinates of the sculpted recessed tablet area in the 1600x900 master plate */
  recess: {
    centerX: number;
    headerY: number;
    nameY: number;
    dividerY: number;
    blessingY: number;
    footerY: number;
    maxWidth: number;
  };
  /** Authentic physical carving color channels for raw deeply-incised stone vs gold-leaf inlay */
  incised: {
    cavityFill: string;
    cavityShadow: string;
    rimHighlight: string;
    metaFill: string;
    dividerStroke: string;
  };
  gilded: {
    goldTop: string;
    goldMid: string;
    goldBot: string;
    bevelShadow: string;
    metaFill: string;
    dividerStroke: string;
  };
  defaultStyle: CarvingStyle;
  spotlightColor: string;
}

const STELE_PLATES: Record<StoneFinish, StelePlateSpec> = {
  kulen: {
    id: "kulen",
    imageUrl: "/assets/steles/stele-kulen.webp",
    title: { km: "ថ្មភក់ភ្នំគូលែន", en: "Kulen Sandstone" },
    pedimentLabel: { km: "កំពូលប្រាំអង្គរវត្ត", en: "Angkor 5-Prang" },
    recess: {
      centerX: 800,
      headerY: 432,
      nameY: 528,
      dividerY: 566,
      blessingY: 622,
      footerY: 680,
      maxWidth: 920,
    },
    incised: {
      cavityFill: "rgba(56, 36, 16, 0.84)",
      cavityShadow: "rgba(24, 13, 5, 0.72)",
      rimHighlight: "rgba(255, 236, 198, 0.65)",
      metaFill: "rgba(68, 45, 22, 0.78)",
      dividerStroke: "rgba(58, 38, 18, 0.68)",
    },
    gilded: {
      goldTop: "#fff0bf",
      goldMid: "#deb059",
      goldBot: "#a8792c",
      bevelShadow: "rgba(22, 13, 4, 0.88)",
      metaFill: "rgba(245, 214, 146, 0.9)",
      dividerStroke: "rgba(232, 190, 108, 0.8)",
    },
    defaultStyle: "incised",
    spotlightColor: "rgba(255, 226, 168, 0.16)",
  },
  pink: {
    id: "pink",
    imageUrl: "/assets/steles/stele-pink.webp",
    title: { km: "ថ្មផ្កាឈូកបន្ទាយស្រី", en: "Banteay Srei Pink" },
    pedimentLabel: { km: "ផ្កាឈូកក្បាច់ភ្ញីភ្លើង", en: "Sacred Lotus" },
    recess: {
      centerX: 810,
      headerY: 400,
      nameY: 500,
      dividerY: 540,
      blessingY: 598,
      footerY: 660,
      maxWidth: 740,
    },
    incised: {
      cavityFill: "rgba(58, 24, 16, 0.86)",
      cavityShadow: "rgba(26, 9, 6, 0.74)",
      rimHighlight: "rgba(255, 214, 196, 0.6)",
      metaFill: "rgba(68, 30, 20, 0.8)",
      dividerStroke: "rgba(60, 26, 18, 0.68)",
    },
    gilded: {
      goldTop: "#ffefc4",
      goldMid: "#e3b464",
      goldBot: "#ad7c34",
      bevelShadow: "rgba(24, 8, 5, 0.88)",
      metaFill: "rgba(248, 214, 152, 0.9)",
      dividerStroke: "rgba(238, 192, 118, 0.8)",
    },
    defaultStyle: "incised",
    spotlightColor: "rgba(255, 208, 186, 0.16)",
  },
  bayon: {
    id: "bayon",
    imageUrl: "/assets/steles/stele-bayon.webp",
    title: { km: "ថ្មប្រផេះបាយ័ន", en: "Bayon Weathered" },
    pedimentLabel: { km: "នាគក្បាល ៧ រាជវង្ស", en: "7-Headed Naga" },
    recess: {
      centerX: 800,
      headerY: 416,
      nameY: 518,
      dividerY: 558,
      blessingY: 618,
      footerY: 682,
      maxWidth: 920,
    },
    incised: {
      cavityFill: "rgba(18, 17, 14, 0.86)",
      cavityShadow: "rgba(6, 6, 4, 0.78)",
      rimHighlight: "rgba(224, 220, 202, 0.52)",
      metaFill: "rgba(26, 25, 21, 0.78)",
      dividerStroke: "rgba(20, 19, 16, 0.68)",
    },
    gilded: {
      goldTop: "#fff0c2",
      goldMid: "#d9ac56",
      goldBot: "#9e7229",
      bevelShadow: "rgba(6, 6, 4, 0.92)",
      metaFill: "rgba(238, 206, 138, 0.88)",
      dividerStroke: "rgba(222, 184, 108, 0.78)",
    },
    defaultStyle: "incised",
    spotlightColor: "rgba(238, 234, 214, 0.15)",
  },
  bronze: {
    id: "bronze",
    imageUrl: "/assets/steles/stele-bronze.webp",
    title: { km: "សំរឹទ្ធមាសរាជវង្ស", en: "Royal Gilded Bronze" },
    pedimentLabel: { km: "ប្រាង្គមាសមហានគរ", en: "Cast Gold Crest" },
    recess: {
      centerX: 800,
      headerY: 412,
      nameY: 516,
      dividerY: 558,
      blessingY: 618,
      footerY: 684,
      maxWidth: 830,
    },
    incised: {
      cavityFill: "rgba(12, 9, 5, 0.86)",
      cavityShadow: "rgba(4, 3, 2, 0.85)",
      rimHighlight: "rgba(218, 182, 114, 0.5)",
      metaFill: "rgba(196, 162, 102, 0.72)",
      dividerStroke: "rgba(196, 162, 102, 0.52)",
    },
    gilded: {
      goldTop: "#fff3cc",
      goldMid: "#e3b45b",
      goldBot: "#a87628",
      bevelShadow: "rgba(5, 3, 1, 0.94)",
      metaFill: "rgba(236, 198, 122, 0.9)",
      dividerStroke: "rgba(228, 188, 108, 0.78)",
    },
    defaultStyle: "gilded",
    spotlightColor: "rgba(255, 220, 142, 0.18)",
  },
};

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

  // Sculpted Museum Stele Studio state
  const [steleName, setSteleName] = useState("");
  const [steleBlessing, setSteleBlessing] = useState("");
  const [stoneFinish, setStoneFinish] = useState<StoneFinish>("kulen");
  const [carvingStyle, setCarvingStyle] = useState<CarvingStyle>("incised");
  const [steleMsg, setSteleMsg] = useState("");
  const [shimmerKey, setShimmerKey] = useState(0);
  const [plateLoadedTick, setPlateLoadedTick] = useState(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const lightPosRef = useRef<{ x: number; y: number }>({ x: 0.72, y: 0.22 });
  const steleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const plateImageCacheRef = useRef<Partial<Record<StoneFinish, HTMLImageElement>>>({});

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

  // Preload all 4 high-resolution sculpted museum stele master plates as soon as Stele Studio opens
  useEffect(() => {
    if (!open || mode !== "stele") return;
    (Object.keys(STELE_PLATES) as StoneFinish[]).forEach((fid) => {
      if (plateImageCacheRef.current[fid]) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        plateImageCacheRef.current[fid] = img;
        setPlateLoadedTick((t) => t + 1);
      };
      img.src = STELE_PLATES[fid].imageUrl;
    });
  }, [open, mode]);

  /**
   * Composite user's custom Khmer/English epigraphy directly onto the real photorealistic
   * 1600x900 sculpted museum stele plate using physical V-groove shadow/catchlight & texture multiply.
   */
  const drawSteleFrame = useCallback(
    (lx: number, ly: number, shimmerProgress = 1) => {
      const canvas = steleCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const W = 1600;
      const H = 900;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      const spec = STELE_PLATES[stoneFinish];
      const plateImg = plateImageCacheRef.current[stoneFinish];

      // 1. Paint matte obsidian museum backdrop + real photographed carved stone plate
      ctx.fillStyle = "#060504";
      ctx.fillRect(0, 0, W, H);

      if (plateImg && plateImg.complete && plateImg.naturalWidth > 0) {
        ctx.drawImage(plateImg, 0, 0, W, H);
      } else {
        // Soft placeholder stone tone while image finishes decoding (<100ms)
        ctx.fillStyle = "#201912";
        ctx.fillRect(100, 50, W - 200, H - 100);
        return;
      }

      // Compute directional raking bevel vector from interactive museum spotlight
      const dx = (0.5 - lx) * 3.4;
      const dy = (0.5 - ly) * 3.4;
      const shadowX = Math.max(-2.2, Math.min(2.2, -dx));
      const shadowY = Math.max(-2.2, Math.min(2.2, -dy));
      const hiX = -shadowX * 0.85;
      const hiY = -shadowY * 0.85;

      const { centerX, headerY, nameY, dividerY, blessingY, footerY, maxWidth } = spec.recess;
      const isGilded = carvingStyle === "gilded";

      // Helper for auto-fitted physical stone-carved or gold-inlaid epigraphy
      const drawEpigraphy = (
        text: string,
        y: number,
        maxPx: number,
        minPx: number,
        weight: number,
        family: string,
        isMeta = false
      ) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        let size = maxPx;
        ctx.font = `${weight} ${size}px ${family}`;
        while (ctx.measureText(text).width > maxWidth && size > minPx) {
          size -= 2;
          ctx.font = `${weight} ${size}px ${family}`;
        }

        if (isGilded) {
          const g = spec.gilded;
          // Deep recessed drop-shadow beneath raised/inlaid gold leaf
          ctx.save();
          ctx.shadowColor = g.bevelShadow;
          ctx.shadowBlur = isMeta ? 3 : 6;
          ctx.shadowOffsetX = shadowX * 1.1;
          ctx.shadowOffsetY = shadowY * 1.3 + 1.2;
          ctx.fillStyle = g.bevelShadow;
          ctx.fillText(text, centerX, y);
          ctx.restore();

          // Burnished metallic 24K gold vertical gradient
          const grad = ctx.createLinearGradient(0, y - size * 0.85, 0, y + size * 0.18);
          grad.addColorStop(0, g.goldTop);
          grad.addColorStop(0.5, g.goldMid);
          grad.addColorStop(1, g.goldBot);
          ctx.fillStyle = isMeta ? g.metaFill : grad;
          ctx.fillText(text, centerX, y);
        } else {
          const inc = spec.incised;
          // 1) Sunlit lower-right stone rim bevel catchlight (creates physical depth into stone!)
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.fillStyle = inc.rimHighlight;
          ctx.fillText(text, centerX + hiX * 0.95 + 0.8, y + hiY * 0.95 + 1.2);
          ctx.restore();

          // 2) Upper-left inner V-cut trench shadow
          ctx.save();
          ctx.globalCompositeOperation = "multiply";
          ctx.fillStyle = inc.cavityShadow;
          ctx.fillText(text, centerX + shadowX * 0.9 - 0.8, y + shadowY * 0.9 - 0.8);

          // 3) Core sunken carved pigment multiplied into the real stone grain!
          ctx.fillStyle = isMeta ? inc.metaFill : inc.cavityFill;
          ctx.fillText(text, centerX, y);
          ctx.restore();
        }
      };

      // 2. Render Chiseled Epigraphy Inside the Sculpted Recess
      drawEpigraphy(
        "សិលាចារឹកចក្រភពខ្មែរ · ANGKOR EPIGRAPHY",
        headerY,
        20,
        15,
        500,
        '"Noto Serif Khmer", "Cinzel", serif',
        true
      );

      const engravedName =
        steleName.trim() || (isKm ? "កូនខ្មែរស្នងមរតកអង្គរ" : "HEIR OF ANGKOR");
      drawEpigraphy(
        engravedName,
        nameY,
        74,
        40,
        600,
        '"Noto Serif Khmer", "Cinzel", serif',
        false
      );

      // Subtle carved Khmer lotus-diamond hairline divider
      ctx.save();
      const halfLine = Math.min(260, maxWidth * 0.34);
      const drawDividerPath = () => {
        ctx.beginPath();
        ctx.moveTo(centerX - halfLine, dividerY);
        ctx.lineTo(centerX - 20, dividerY);
        ctx.moveTo(centerX + 20, dividerY);
        ctx.lineTo(centerX + halfLine, dividerY);
        ctx.moveTo(centerX, dividerY - 7);
        ctx.lineTo(centerX + 12, dividerY);
        ctx.lineTo(centerX, dividerY + 7);
        ctx.lineTo(centerX - 12, dividerY);
        ctx.closePath();
        ctx.stroke();
      };
      ctx.lineWidth = 1.6;
      if (!isGilded) {
        ctx.save();
        ctx.translate(hiX * 0.7 + 0.6, hiY * 0.7 + 0.9);
        ctx.globalCompositeOperation = "screen";
        ctx.strokeStyle = spec.incised.rimHighlight;
        drawDividerPath();
        ctx.restore();
        ctx.globalCompositeOperation = "multiply";
        ctx.strokeStyle = spec.incised.dividerStroke;
        drawDividerPath();
      } else {
        ctx.strokeStyle = spec.gilded.dividerStroke;
        drawDividerPath();
      }
      ctx.restore();

      const engravedBlessing =
        steleBlessing.trim() || STELE_BLESSING_PRESETS[0][lang];
      drawEpigraphy(
        engravedBlessing,
        blessingY,
        30,
        19,
        500,
        '"Noto Serif Khmer", "Cormorant Garamond", serif',
        false
      );

      drawEpigraphy(
        isKm
          ? "គ.ស. ៨០២ — ១៤៣១ · មហានគរអង្គរ"
          : "802 — 1431 CE · ANGKOR · KAMBUJADESA",
        footerY,
        18,
        14,
        500,
        '"Noto Serif Khmer", "Cinzel", serif',
        true
      );

      // 3. Interactive Museum Raking Spotlight Sheen across the sculpted stone relief
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const spot = ctx.createRadialGradient(
        lx * W,
        ly * H,
        24,
        lx * W,
        ly * H,
        W * 0.52
      );
      spot.addColorStop(0, spec.spotlightColor);
      spot.addColorStop(0.55, "rgba(255, 224, 168, 0.03)");
      spot.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      // 4. Optional Golden Gallery Sweep on Finish / Style Switch
      if (shimmerProgress < 1) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const sweepX = -260 + (W + 520) * shimmerProgress;
        const sweep = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, 0);
        sweep.addColorStop(0, "rgba(255, 228, 168, 0)");
        sweep.addColorStop(0.5, "rgba(255, 232, 174, 0.16)");
        sweep.addColorStop(1, "rgba(255, 228, 168, 0)");
        ctx.fillStyle = sweep;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },
    [stoneFinish, carvingStyle, steleName, steleBlessing, lang, isKm]
  );

  // Render & animate golden light sweep on state or plate load
  useEffect(() => {
    if (!open || mode !== "stele") return;
    let rafId = 0;
    const start = performance.now();
    const duration = 620;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      drawSteleFrame(lightPosRef.current.x, lightPosRef.current.y, p);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, mode, shimmerKey, plateLoadedTick, drawSteleFrame]);

  // Interactive 3D perspective tilt + live gallery spotlight
  const handleStelePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = steleCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(0.06, Math.min(0.94, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0.06, Math.min(0.94, (e.clientY - rect.top) / rect.height));
      lightPosRef.current = { x: nx, y: ny };
      setTilt({
        rx: (0.5 - ny) * 5.2,
        ry: (nx - 0.5) * 6.4,
      });
      drawSteleFrame(nx, ny, 1);
    },
    [drawSteleFrame]
  );

  const handleStelePointerLeave = useCallback(() => {
    lightPosRef.current = { x: 0.72, y: 0.22 };
    setTilt({ rx: 0, ry: 0 });
    drawSteleFrame(0.72, 0.22, 1);
  }, [drawSteleFrame]);

  const handleSelectFinish = (fid: StoneFinish) => {
    khmerAudio.playHoverChime(1.1);
    setStoneFinish(fid);
    setCarvingStyle(STELE_PLATES[fid].defaultStyle);
    setShimmerKey((k) => k + 1);
  };

  const handleDownloadStele = () => {
    const canvas = steleCanvasRef.current;
    if (!canvas) return;
    khmerAudio.playHoverChime(1.18);
    drawSteleFrame(lightPosRef.current.x, lightPosRef.current.y, 1);
    const link = document.createElement("a");
    link.download = `khmer-empire-stele-${stoneFinish}-${carvingStyle}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setSteleMsg(
      isKm
        ? "បានទាញយកសិលាចារឹកថ្មភក់ HD (1600×900 PNG) រួចរាល់"
        : "HD Sculpted Stele (1600×900 PNG) downloaded."
    );
    window.setTimeout(() => setSteleMsg(""), 4000);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#070605]"
      role="dialog"
      aria-modal="true"
      aria-label="Angkor Historian Archive & Sandstone Stele Studio"
    >
      {/* Top Editorial Header Bar */}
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
              setShimmerKey((k) => k + 1);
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
            onClick={() => {
              setMode("stele");
              setShimmerKey((k) => k + 1);
            }}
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
          /* CHAMBER II: PRODUCTION MUSEUM SCULPTED STELE ATELIER */
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Luxury Atelier Control Console */}
            <div className="space-y-5 rounded-2xl border border-[#d6ab62]/20 bg-[linear-gradient(180deg,rgba(20,16,11,0.96),rgba(11,9,7,0.98))] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:p-7 lg:col-span-5">
              <div>
                <p
                  className={`text-[#d6ab62] ${
                    isKm
                      ? "font-khmer text-[11.5px]"
                      : "font-display text-[10px] tracking-[0.26em] uppercase"
                  }`}
                >
                  {isKm ? "រោងជាងសិលាចារឹកអង្គរ" : "ANGKOR EPIGRAPHY ATELIER"}
                </p>
                <h3
                  className={`mt-1 text-[#faf0dc] ${
                    isKm
                      ? "font-khmer text-[21px] font-medium"
                      : "font-display text-[21px] tracking-[0.05em]"
                  }`}
                >
                  {isKm ? "ឆ្លាក់ឈ្មោះលើផ្ទាំងសិលាចារឹក" : "Sculpt Your Imperial Stele"}
                </h3>
              </div>

              {/* 4 Photorealistic Sculpted Stele Plate Selector Cards */}
              <div>
                <p
                  className={`mb-2 text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12px]"
                      : "font-display text-[9.5px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ជ្រើសរើសផ្ទាំងសិលាចារឹកប្រវត្តិសាស្ត្រ" : "Select Sculpted Monument Plate"}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(STELE_PLATES) as StoneFinish[]).map((fid) => {
                    const plate = STELE_PLATES[fid];
                    const active = stoneFinish === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => handleSelectFinish(fid)}
                        className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                          active
                            ? "border-[#f0c97a] bg-[#1e160c] ring-1 ring-[#f0c97a]/45"
                            : "border-[#d6ab62]/18 bg-[#120e09] opacity-80 hover:border-[#d6ab62]/50 hover:opacity-100"
                        }`}
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060504]">
                          <img
                            src={plate.imageUrl}
                            alt={plate.title[lang]}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                          <div className="absolute inset-x-2 bottom-1.5">
                            <p
                              className={`truncate text-[#faf0dc] ${
                                isKm ? "font-khmer text-[11px] font-medium" : "font-display text-[9px] tracking-wider uppercase"
                              }`}
                            >
                              {plate.title[lang]}
                            </p>
                            <p className={`truncate text-[9px] text-[#d6ab62]/85 ${isKm ? "font-khmer" : ""}`}>
                              {plate.pedimentLabel[lang]}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inscription Fields */}
              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="stele-name-field"
                    className={`block text-[#d6ab62]/90 ${
                      isKm
                        ? "font-khmer text-[12px]"
                        : "font-display text-[9.5px] tracking-[0.2em] uppercase"
                    }`}
                  >
                    {isKm ? "ឈ្មោះឆ្លាក់លើថ្ម (ខ្មែរ ឬ អង់គ្លេស)" : "Name to Engrave (Khmer or English)"}
                  </label>
                  <input
                    id="stele-name-field"
                    type="text"
                    maxLength={28}
                    value={steleName}
                    onChange={(e) => setSteleName(e.target.value)}
                    placeholder={isKm ? "ឧទាហរណ៍៖ សុវណ្ណ ចន្ទ្រា" : "e.g., Sovann Chandra"}
                    className={`mt-1.5 w-full rounded-lg border border-[#d6ab62]/28 bg-[#090705] px-3.5 py-2.5 text-[#faf0dc] placeholder-[#7d6c56] outline-none transition-colors focus:border-[#f0c97a] ${
                      isKm ? "font-khmer text-[14.5px]" : "text-[14px]"
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="stele-blessing-field"
                    className={`block text-[#d6ab62]/90 ${
                      isKm
                        ? "font-khmer text-[12px]"
                        : "font-display text-[9.5px] tracking-[0.2em] uppercase"
                    }`}
                  >
                    {isKm ? "ពាក្យប្រសិទ្ធី ឬសារអមតៈ" : "Inscription or Blessing"}
                  </label>
                  <input
                    id="stele-blessing-field"
                    type="text"
                    maxLength={58}
                    value={steleBlessing}
                    onChange={(e) => setSteleBlessing(e.target.value)}
                    placeholder={STELE_BLESSING_PRESETS[0][lang]}
                    className={`mt-1.5 w-full rounded-lg border border-[#d6ab62]/28 bg-[#090705] px-3.5 py-2.5 text-[#faf0dc] placeholder-[#7d6c56] outline-none transition-colors focus:border-[#f0c97a] ${
                      isKm ? "font-khmer text-[13px]" : "text-[13px]"
                    }`}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {STELE_BLESSING_PRESETS.map((preset, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          khmerAudio.playHoverChime(1.06 + i * 0.04);
                          setSteleBlessing(preset[lang]);
                        }}
                        className={`rounded-full border border-[#d6ab62]/22 bg-[#16110b] px-2.5 py-0.5 text-[10.5px] text-[#cbb89a] transition-colors hover:border-[#f0c97a] hover:text-[#fff1d4] ${
                          isKm ? "font-khmer" : ""
                        }`}
                      >
                        {isKm ? `គំរូទី ${i + 1}` : `Preset ${i + 1}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Carving Finish Toggle: Raw Deep-Incised Stone vs. 24K Gold-Leaf Inlay */}
              <div>
                <p
                  className={`text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12px]"
                      : "font-display text-[9.5px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "បច្ចេកទេសឆ្លាក់អក្សរ" : "Engraving Technique"}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "incised", km: "ឆ្លាក់ជម្រៅលើថ្ម", en: "Deep Carved Stone" },
                      { id: "gilded", km: "ឆ្លាក់បិតមាសរាជវង្ស", en: "24K Gold Inlay" },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        khmerAudio.playHoverChime(1.12);
                        setCarvingStyle(st.id);
                        setShimmerKey((k) => k + 1);
                      }}
                      className={`rounded-lg border py-2 text-center transition-all ${
                        isKm
                          ? "font-khmer text-[12px]"
                          : "font-display text-[10px] tracking-[0.14em] uppercase"
                      } ${
                        carvingStyle === st.id
                          ? "border-[#f0c97a] bg-[#2a1f10] text-[#fff2d4]"
                          : "border-[#d6ab62]/20 bg-[#14100b] text-[#cbb89a]/75 hover:border-[#d6ab62]/50"
                      }`}
                    >
                      {isKm ? st.km : st.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadStele}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#e6be72]/85 bg-[linear-gradient(180deg,#382814,#251a0d)] px-4 py-3 text-[#fff3d6] shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-all hover:border-[#f5d58c] hover:brightness-110 ${
                    isKm
                      ? "font-khmer text-[13px] font-medium"
                      : "font-display text-[10.5px] tracking-[0.18em] uppercase"
                  }`}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isKm ? "ទាញយកសិលាចារឹក HD" : "Download Stele PNG"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    khmerAudio.playHoverChime(1.22);
                    setShimmerKey((k) => k + 1);
                  }}
                  title={isKm ? "បញ្ចាំងពន្លឺសារមន្ទីរឡើងវិញ" : "Replay gallery light sweep"}
                  className="flex items-center justify-center rounded-xl border border-[#d6ab62]/30 bg-[#15100a] px-3.5 text-[#e8c67d] transition-colors hover:border-[#f0c97a] hover:bg-[#241b10]"
                >
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>

              {steleMsg && (
                <p
                  className={`rounded-lg border border-[#d6ab62]/40 bg-[#1b140c] px-4 py-2 text-[#f2d79d] ${
                    isKm ? "font-khmer text-[12px]" : "text-[12px]"
                  }`}
                >
                  {steleMsg}
                </p>
              )}
            </div>

            {/* Right Museum Gallery Showcase Stage with Smooth 3D Tilt */}
            <div className="lg:col-span-7">
              <div
                className="relative rounded-2xl border border-[#d6ab62]/18 bg-[#050403] p-2 shadow-[0_40px_110px_rgba(0,0,0,0.95)]"
                style={{ perspective: "1400px" }}
              >
                <div
                  className="overflow-hidden rounded-xl transition-transform duration-200 ease-out"
                  style={{
                    transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                  }}
                >
                  <canvas
                    ref={steleCanvasRef}
                    onPointerMove={handleStelePointerMove}
                    onPointerLeave={handleStelePointerLeave}
                    className="aspect-[16/9] w-full cursor-crosshair touch-none"
                  />
                </div>
              </div>
              <p
                className={`mt-3 text-center text-[#a69274] ${
                  isKm
                    ? "font-khmer text-[11.5px]"
                    : "font-display text-[9.5px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm
                  ? "អូសកណ្ដុរលើផ្ទាំងសិលាចារឹក ដើម្បីផ្លាស់ប្តូរពន្លឺសារមន្ទីរ និងមុំ 3D · 1600×900 HD"
                  : "MOVE CURSOR OVER TABLET FOR INTERACTIVE 3D GALLERY LIGHT · 1600×900 HD"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
