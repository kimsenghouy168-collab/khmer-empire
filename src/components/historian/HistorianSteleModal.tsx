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
type SteleMotif = "towers" | "lotus" | "naga";

interface StonePalette {
  id: StoneFinish;
  label: { km: string; en: string };
  swatch: string;
  baseTop: string;
  baseMid: string;
  baseBot: string;
  veinLight: string;
  veinDark: string;
  patina: string;
  chiselShadow: string;
  chiselHighlight: string;
  textMain: string;
  textSub: string;
  textMeta: string;
  accentGold: string;
  spotlightTint: string;
}

const STONE_PALETTES: Record<StoneFinish, StonePalette> = {
  kulen: {
    id: "kulen",
    label: { km: "ថ្មភក់ភ្នំគូលែន", en: "Kulen Sandstone" },
    swatch: "linear-gradient(135deg, #8b7355, #473927)",
    baseTop: "#544634",
    baseMid: "#433728",
    baseBot: "#2c2319",
    veinLight: "rgba(182, 152, 108, 0.08)",
    veinDark: "rgba(18, 13, 8, 0.14)",
    patina: "rgba(74, 82, 54, 0.18)",
    chiselShadow: "rgba(9, 6, 3, 0.94)",
    chiselHighlight: "rgba(240, 212, 158, 0.56)",
    textMain: "#e4cfab",
    textSub: "#cfba94",
    textMeta: "rgba(218, 187, 136, 0.8)",
    accentGold: "rgba(226, 189, 125, 0.68)",
    spotlightTint: "rgba(255, 224, 166, 0.22)",
  },
  pink: {
    id: "pink",
    label: { km: "ថ្មផ្កាឈូកបន្ទាយស្រី", en: "Banteay Srei Pink" },
    swatch: "linear-gradient(135deg, #9d6856, #4c2d25)",
    baseTop: "#5c3c33",
    baseMid: "#4a2f27",
    baseBot: "#2d1b16",
    veinLight: "rgba(212, 146, 122, 0.09)",
    veinDark: "rgba(22, 10, 8, 0.16)",
    patina: "rgba(96, 62, 46, 0.18)",
    chiselShadow: "rgba(12, 5, 4, 0.94)",
    chiselHighlight: "rgba(248, 198, 174, 0.55)",
    textMain: "#edd1be",
    textSub: "#d9b7a2",
    textMeta: "rgba(232, 180, 152, 0.8)",
    accentGold: "rgba(236, 182, 148, 0.68)",
    spotlightTint: "rgba(255, 206, 182, 0.22)",
  },
  bayon: {
    id: "bayon",
    label: { km: "ថ្មប្រផេះបាយ័ន", en: "Bayon Weathered" },
    swatch: "linear-gradient(135deg, #6e6c61, #2c2c27)",
    baseTop: "#44433c",
    baseMid: "#35342e",
    baseBot: "#21201c",
    veinLight: "rgba(176, 175, 158, 0.07)",
    veinDark: "rgba(10, 10, 9, 0.16)",
    patina: "rgba(68, 86, 56, 0.24)",
    chiselShadow: "rgba(6, 6, 5, 0.95)",
    chiselHighlight: "rgba(222, 218, 198, 0.5)",
    textMain: "#ded9c8",
    textSub: "#c5c0ae",
    textMeta: "rgba(206, 199, 176, 0.78)",
    accentGold: "rgba(208, 196, 156, 0.65)",
    spotlightTint: "rgba(235, 232, 212, 0.19)",
  },
  bronze: {
    id: "bronze",
    label: { km: "សំរឹទ្ធមាសរាជវង្ស", en: "Royal Gilded Bronze" },
    swatch: "linear-gradient(135deg, #c99a45, #291e11)",
    baseTop: "#2f2518",
    baseMid: "#21190f",
    baseBot: "#120d08",
    veinLight: "rgba(218, 170, 82, 0.08)",
    veinDark: "rgba(6, 4, 2, 0.2)",
    patina: "rgba(44, 78, 68, 0.22)",
    chiselShadow: "rgba(4, 3, 1, 0.96)",
    chiselHighlight: "rgba(255, 224, 146, 0.78)",
    textMain: "#f5d791",
    textSub: "#e0be75",
    textMeta: "rgba(232, 194, 114, 0.85)",
    accentGold: "rgba(246, 206, 122, 0.84)",
    spotlightTint: "rgba(255, 218, 138, 0.24)",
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

/** Deterministic PRNG so the monolithic sandstone grain is richly organic and identical across frames */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a seamless 1400x920 monolithic weathered sandstone slab (cached per stone finish).
 * Zero tile seams, authentic sedimentary strata, quartz grain, hand-chiseled dressing & patina.
 */
function buildMonolithicStoneSlab(finish: StoneFinish): HTMLCanvasElement {
  const W = 1400;
  const H = 920;
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const pal = STONE_PALETTES[finish];
  const seedMap: Record<StoneFinish, number> = {
    kulen: 8021113,
    pink: 9671181,
    bayon: 11811431,
    bronze: 9211200,
  };
  const rand = mulberry32(seedMap[finish]);

  // 1. Monolithic stone base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
  baseGrad.addColorStop(0, pal.baseTop);
  baseGrad.addColorStop(0.5, pal.baseMid);
  baseGrad.addColorStop(1, pal.baseBot);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Natural horizontal sedimentary sandstone strata (subtle organic waves across the monolith)
  for (let band = 0; band < 32; band++) {
    const y0 = rand() * H;
    const thickness = 10 + rand() * 44;
    const amp = 4 + rand() * 14;
    const phase = rand() * Math.PI * 2;
    const freq = 0.002 + rand() * 0.004;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= W; x += 40) {
      ctx.lineTo(x, y0 + Math.sin(x * freq + phase) * amp);
    }
    ctx.lineTo(W, y0 + thickness);
    ctx.lineTo(0, y0 + thickness);
    ctx.closePath();
    ctx.fillStyle = rand() > 0.48 ? pal.veinLight : pal.veinDark;
    ctx.fill();
  }

  // 3. Soft weathered cloud blotches & ancient temple lichen patina near outer margins
  for (let i = 0; i < 42; i++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const r = 70 + rand() * 210;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const isEdge = cx < 240 || cx > W - 240 || cy < 180 || cy > H - 180;
    if (isEdge && rand() > 0.45) {
      g.addColorStop(0, pal.patina);
      g.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      const dark = rand() > 0.5;
      g.addColorStop(0, dark ? "rgba(8,6,4,0.16)" : "rgba(255,232,190,0.05)");
      g.addColorStop(1, "rgba(0,0,0,0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // 4. Fine hand-dressed Angkorian mason's chisel marks (subtle diagonal tooling)
  ctx.save();
  ctx.lineWidth = 1;
  for (let i = 0; i < 620; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const len = 8 + rand() * 24;
    const ang = -0.35 + (rand() - 0.5) * 0.25;
    ctx.strokeStyle =
      rand() > 0.5 ? "rgba(255, 232, 188, 0.035)" : "rgba(6, 4, 2, 0.08)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Fine sedimentary quartz grain & micro-pitting (14,000 crisp pores)
  for (let i = 0; i < 14000; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const size = rand() > 0.85 ? 2.2 : 1.25;
    const isLight = rand() > 0.56;
    ctx.fillStyle = isLight
      ? `rgba(248, 224, 180, ${(0.03 + rand() * 0.065).toFixed(3)})`
      : `rgba(8, 5, 3, ${(0.06 + rand() * 0.14).toFixed(3)})`;
    ctx.fillRect(x, y, size, size);
  }

  // 6. Subtle authentic weathered hairline stone fissures near two outer corners (never over text)
  const drawCrack = (startX: number, startY: number, dirX: number, dirY: number, steps: number) => {
    let x = startX;
    let y = startY;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const pts: [number, number][] = [[x, y]];
    for (let s = 0; s < steps; s++) {
      x += dirX * (10 + rand() * 14) + (rand() - 0.5) * 9;
      y += dirY * (10 + rand() * 14) + (rand() - 0.5) * 9;
      pts.push([x, y]);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(8, 5, 3, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    pts.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px + 1, py + 1);
      else ctx.lineTo(px + 1, py + 1);
    });
    ctx.strokeStyle = "rgba(235, 206, 158, 0.16)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  };

  drawCrack(18, 128, 1, 0.55, 8);
  drawCrack(W - 22, H - 165, -1, -0.45, 7);
  drawCrack(W - 260, 14, -0.3, 1, 5);

  // 7. Outer sculpted stone slab bevel shadow (makes the tablet feel physically thick)
  const topEdge = ctx.createLinearGradient(0, 0, 0, 26);
  topEdge.addColorStop(0, "rgba(246, 218, 168, 0.18)");
  topEdge.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = topEdge;
  ctx.fillRect(0, 0, W, 26);

  const botEdge = ctx.createLinearGradient(0, H - 30, 0, H);
  botEdge.addColorStop(0, "rgba(0, 0, 0, 0)");
  botEdge.addColorStop(1, "rgba(4, 3, 2, 0.65)");
  ctx.fillStyle = botEdge;
  ctx.fillRect(0, H - 30, W, 30);

  return off;
}

/** Draw an authentic stepped ogival Khmer lotus-bud prang tower */
function drawKhmerPrang(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  width: number,
  height: number,
  tiers: number
) {
  ctx.beginPath();
  // Base plinth
  ctx.moveTo(cx - width * 0.6, baseY);
  ctx.lineTo(cx + width * 0.6, baseY);
  // Stepped ogival lotus tiers tapering to kalasha spire
  for (let t = 0; t < tiers; t++) {
    const frac = t / tiers;
    const nextFrac = (t + 1) / tiers;
    const y0 = baseY - frac * height * 0.84;
    const y1 = baseY - nextFrac * height * 0.84;
    const w0 = (width * 0.52) * Math.pow(1 - frac * 0.82, 0.82);
    const w1 = (width * 0.52) * Math.pow(1 - nextFrac * 0.82, 0.82);

    // Left ogival curve
    ctx.moveTo(cx - w0, y0);
    ctx.quadraticCurveTo(cx - w0 * 1.06, (y0 + y1) * 0.5, cx - w1, y1);
    // Horizontal lotus-molding band
    ctx.lineTo(cx + w1, y1);
    // Right ogival curve
    ctx.quadraticCurveTo(cx + w0 * 1.06, (y0 + y1) * 0.5, cx + w0, y0);
  }
  // Crown lotus bud & finial spire
  const crownBase = baseY - height * 0.84;
  ctx.moveTo(cx - width * 0.08, crownBase);
  ctx.quadraticCurveTo(cx, crownBase - height * 0.14, cx, baseY - height);
  ctx.quadraticCurveTo(cx, crownBase - height * 0.14, cx + width * 0.08, crownBase);
  ctx.stroke();
}

/** Draw an ornate 8-petal Khmer Kbach lotus corner rosette */
function drawCornerRosette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.3);
    ctx.quadraticCurveTo(r * 0.26, -r * 0.68, 0, -r);
    ctx.quadraticCurveTo(-r * 0.26, -r * 0.68, 0, -r * 0.3);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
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
  const [steleMotif, setSteleMotif] = useState<SteleMotif>("towers");
  const [stoneFinish, setStoneFinish] = useState<StoneFinish>("kulen");
  const [steleMsg, setSteleMsg] = useState("");
  const [shimmerKey, setShimmerKey] = useState(0);

  // Interactive gallery raking spotlight position (normalized 0..1)
  const lightPosRef = useRef<{ x: number; y: number }>({ x: 0.78, y: 0.16 });
  const targetLightRef = useRef<{ x: number; y: number }>({ x: 0.78, y: 0.16 });
  const steleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stoneCacheRef = useRef<Partial<Record<StoneFinish, HTMLCanvasElement>>>({});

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

  const drawSteleFrame = useCallback(
    (lx: number, ly: number, shimmerProgress = 1) => {
      const canvas = steleCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const W = 1400;
      const H = 920;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      const pal = STONE_PALETTES[stoneFinish];

      // 1. Blit cached monolithic procedural sandstone slab (0 tile seams, 60fps fast!)
      let slab = stoneCacheRef.current[stoneFinish];
      if (!slab) {
        slab = buildMonolithicStoneSlab(stoneFinish);
        stoneCacheRef.current[stoneFinish] = slab;
      }
      ctx.drawImage(slab, 0, 0);

      // Compute directional raking bevel vector from current gallery spotlight
      const dx = (0.5 - lx) * 3.8; // shadow shifts away from light
      const dy = (0.5 - ly) * 3.8;
      const shadowX = Math.max(-2.6, Math.min(2.6, -dx));
      const shadowY = Math.max(-2.6, Math.min(2.6, -dy));
      const hiX = -shadowX * 0.9;
      const hiY = -shadowY * 0.9;

      // 2. Dynamic Interactive Raking Museum Spotlight
      const spotX = lx * W;
      const spotY = ly * H;
      const rake = ctx.createRadialGradient(spotX, spotY, 30, W * 0.5, H * 0.5, W * 0.85);
      rake.addColorStop(0, pal.spotlightTint);
      rake.addColorStop(0.45, "rgba(24, 18, 12, 0.14)");
      rake.addColorStop(1, "rgba(6, 4, 3, 0.72)");
      ctx.fillStyle = rake;
      ctx.fillRect(0, 0, W, H);

      // Helper to carve any stroke path with authentic V-groove shadow + sunlit catchlight
      const carveStroke = (drawFn: () => void, width = 2.1, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Deep V-groove inner shadow
        ctx.save();
        ctx.translate(shadowX * 0.9, shadowY * 0.9);
        ctx.strokeStyle = pal.chiselShadow;
        ctx.lineWidth = width + 1.5;
        drawFn();
        ctx.restore();

        // Warm raking-light rim catchlight
        ctx.save();
        ctx.translate(hiX * 0.85, hiY * 0.85);
        ctx.strokeStyle = pal.chiselHighlight;
        ctx.lineWidth = Math.max(1.1, width * 0.78);
        drawFn();
        ctx.restore();

        // Crisp core engraved channel
        ctx.strokeStyle = pal.accentGold;
        ctx.lineWidth = Math.max(0.9, width * 0.55);
        drawFn();
        ctx.restore();
      };

      // 3. Recessed Monolithic Architectural Frame + Ornate Corner Kbach Rosettes
      // Deep outer mitered trench
      carveStroke(() => {
        ctx.strokeRect(48, 48, W - 96, H - 96);
      }, 3.4, 0.95);

      // Inner carved architectural molding with notched corners
      const pad = 80;
      const notch = 34;
      carveStroke(() => {
        ctx.beginPath();
        ctx.moveTo(pad + notch, pad);
        ctx.lineTo(W - pad - notch, pad);
        ctx.lineTo(W - pad, pad + notch);
        ctx.lineTo(W - pad, H - pad - notch);
        ctx.lineTo(W - pad - notch, H - pad);
        ctx.lineTo(pad + notch, H - pad);
        ctx.lineTo(pad, H - pad - notch);
        ctx.lineTo(pad, pad + notch);
        ctx.closePath();
        ctx.stroke();
      }, 1.8, 0.82);

      // Subtle inner lotus-bead hairline
      carveStroke(() => {
        ctx.strokeRect(98, 98, W - 196, H - 196);
      }, 1.0, 0.45);

      // 4 Ornate 8-Petal Khmer Corner Lotus Rosettes
      const rosettePts: [number, number][] = [
        [76, 76],
        [W - 76, 76],
        [76, H - 76],
        [W - 76, H - 76],
      ];
      rosettePts.forEach(([rx, ry]) => {
        carveStroke(() => drawCornerRosette(ctx, rx, ry, 18), 1.4, 0.82);
      });

      // Side temple-column midpoint ornaments
      carveStroke(() => {
        ctx.beginPath();
        ctx.moveTo(64, H / 2 - 42);
        ctx.lineTo(64, H / 2 + 42);
        ctx.moveTo(W - 64, H / 2 - 42);
        ctx.lineTo(W - 64, H / 2 + 42);
        ctx.stroke();
        drawCornerRosette(ctx, 64, H / 2, 10);
        drawCornerRosette(ctx, W - 64, H / 2, 10);
      }, 1.2, 0.55);

      // 4. Authentic Carved Angkorian Crown Pediment Motif (y = 228 baseline)
      ctx.save();
      ctx.translate(W / 2, 232);

      if (steleMotif === "towers") {
        // Authentic 5 Stepped Lotus-Bud Angkor Wat Prangs + Stepped Sanctuary Plinth
        carveStroke(() => {
          // Outer two sanctuary prangs
          drawKhmerPrang(ctx, -148, 12, 42, 66, 4);
          drawKhmerPrang(ctx, 148, 12, 42, 66, 4);
          // Mid two prangs
          drawKhmerPrang(ctx, -78, 12, 54, 96, 5);
          drawKhmerPrang(ctx, 78, 12, 54, 96, 5);
          // Central Mount Meru Lotus Prang
          drawKhmerPrang(ctx, 0, 12, 68, 132, 6);

          // Stepped temple causeway / plinth with rhythmic colonnade ticks
          ctx.beginPath();
          ctx.moveTo(-210, 14);
          ctx.lineTo(210, 14);
          ctx.moveTo(-236, 24);
          ctx.lineTo(236, 24);
          for (let x = -190; x <= 190; x += 20) {
            ctx.moveTo(x, 14);
            ctx.lineTo(x, 23);
          }
          ctx.stroke();
        }, 1.85, 0.96);
      } else if (steleMotif === "lotus") {
        // Sacred Double-Tier Angkorian Blooming Lotus + Flowing Kbach Scroll Tendrils
        carveStroke(() => {
          // Outer guard petals
          for (let i = -4; i <= 4; i++) {
            ctx.save();
            ctx.rotate(i * 0.27);
            const h = 92 - Math.abs(i) * 10;
            const w = 22 - Math.abs(i) * 1.4;
            ctx.beginPath();
            ctx.moveTo(0, 14);
            ctx.bezierCurveTo(w, -h * 0.35, w * 0.85, -h * 0.78, 0, -h);
            ctx.bezierCurveTo(-w * 0.85, -h * 0.78, -w, -h * 0.35, 0, 14);
            ctx.stroke();
            ctx.restore();
          }
          // Inner glowing lotus heart
          ctx.beginPath();
          ctx.arc(0, -14, 16, 0, Math.PI * 2);
          ctx.moveTo(-195, 18);
          ctx.quadraticCurveTo(-110, 4, -55, 18);
          ctx.lineTo(55, 18);
          ctx.quadraticCurveTo(110, 4, 195, 18);
          ctx.stroke();
        }, 1.8, 0.95);
      } else {
        // Royal 7-Headed Naga Fan Crest rising from Carved Lotus Collar
        carveStroke(() => {
          // Sculpted fan hood halo
          ctx.beginPath();
          ctx.arc(0, 14, 86, Math.PI * 1.06, -Math.PI * 0.06);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 14, 70, Math.PI * 1.1, -Math.PI * 0.1);
          ctx.stroke();

          // 7 Radiant Naga Hood Heads with spires
          for (let i = -3; i <= 3; i++) {
            const ang = -Math.PI / 2 + i * 0.34;
            const hx = Math.cos(ang) * 86;
            const hy = 14 + Math.sin(ang) * 86;
            const tx = Math.cos(ang) * 112;
            const ty = 14 + Math.sin(ang) * 112;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 28, 14 + Math.sin(ang) * 28);
            ctx.lineTo(hx, hy);
            ctx.moveTo(hx, hy);
            ctx.arc(hx, hy, i === 0 ? 14 : 10.5, 0, Math.PI * 2);
            ctx.moveTo(hx, hy - (i === 0 ? 14 : 10));
            ctx.lineTo(tx, ty);
            ctx.stroke();
          }
          // Pedestal base
          ctx.beginPath();
          ctx.moveTo(-165, 22);
          ctx.lineTo(165, 22);
          ctx.stroke();
        }, 1.85, 0.95);
      }
      ctx.restore();

      // 5. True V-Groove Chiseled Typography Helper (auto-scales to fit cleanly within stone frame!)
      const drawChiseledText = (
        text: string,
        y: number,
        maxPx: number,
        minPx: number,
        weight: number,
        family: string,
        fillMain: string,
        maxWidth: number
      ) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        let size = maxPx;
        ctx.font = `${weight} ${size}px ${family}`;
        while (ctx.measureText(text).width > maxWidth && size > minPx) {
          size -= 2;
          ctx.font = `${weight} ${size}px ${family}`;
        }

        // Deep dark carved cavity shadow (shifts dynamically with museum spotlight!)
        ctx.fillStyle = pal.chiselShadow;
        ctx.fillText(text, W / 2 + shadowX * 1.15, y + shadowY * 1.15);

        // Warm raking-light lower stone bevel catchlight
        ctx.fillStyle = pal.chiselHighlight;
        ctx.fillText(text, W / 2 + hiX * 1.05, y + hiY * 1.05);

        // Recessed carved core stone pigment
        ctx.fillStyle = fillMain;
        ctx.fillText(text, W / 2, y);
      };

      // Top epigraphic archive header
      drawChiseledText(
        "សិលាចារឹកចក្រភពខ្មែរ · ANGKOR SANDSTONE STELE",
        312,
        21,
        16,
        500,
        '"Noto Serif Khmer", "Cinzel", serif',
        pal.textMeta,
        W - 260
      );

      // Main Chiseled Name
      const engravedName =
        steleName.trim() || (isKm ? "កូនខ្មែរស្នងមរតកអង្គរ" : "HEIR OF ANGKOR");
      drawChiseledText(
        engravedName,
        462,
        78,
        42,
        600,
        '"Noto Serif Khmer", "Cinzel", serif',
        pal.textMain,
        W - 260
      );

      // Ornate Carved Lotus-Diamond Horizontal Divider
      carveStroke(() => {
        const dyLine = 528;
        ctx.beginPath();
        ctx.moveTo(260, dyLine);
        ctx.lineTo(W / 2 - 26, dyLine);
        ctx.moveTo(W / 2 + 26, dyLine);
        ctx.lineTo(W - 260, dyLine);
        // Center diamond jewel
        ctx.moveTo(W / 2, dyLine - 10);
        ctx.lineTo(W / 2 + 16, dyLine);
        ctx.lineTo(W / 2, dyLine + 10);
        ctx.lineTo(W / 2 - 16, dyLine);
        ctx.closePath();
        ctx.stroke();
      }, 1.5, 0.85);

      // Chiseled Blessing / Inscription
      const engravedBlessing =
        steleBlessing.trim() || STELE_BLESSING_PRESETS[0][lang];
      drawChiseledText(
        engravedBlessing,
        626,
        32,
        21,
        400,
        '"Noto Serif Khmer", "Cormorant Garamond", serif',
        pal.textSub,
        W - 280
      );

      // Bottom Royal Dynasty Stamp & Catalog Reference
      drawChiseledText(
        "K. 2026 · គ.ស. ៨០២ — ១៤៣១ · KHMEREMPIRE.VERCEL.APP",
        784,
        18,
        14,
        500,
        '"Noto Serif Khmer", "Cinzel", serif',
        pal.textMeta,
        W - 280
      );

      // 6. Subtle stone grain unification pass so letters visibly share the real sandstone surface!
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.28;
      ctx.drawImage(slab, 0, 0);
      ctx.restore();

      // 7. Optional Golden Chisel-Dust Sweep Animation when user changes finish/motif
      if (shimmerProgress < 1) {
        const sweepX = -260 + (W + 520) * shimmerProgress;
        const sweep = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, 0);
        sweep.addColorStop(0, "rgba(255, 224, 152, 0)");
        sweep.addColorStop(0.5, "rgba(255, 228, 166, 0.22)");
        sweep.addColorStop(1, "rgba(255, 224, 152, 0)");
        ctx.fillStyle = sweep;
        ctx.fillRect(0, 0, W, H);
      }
    },
    [stoneFinish, steleMotif, steleName, steleBlessing, lang, isKm]
  );

  // Render on input/finish/motif change + gentle golden light-sweep transition
  useEffect(() => {
    if (!open || mode !== "stele") return;
    let rafId = 0;
    const start = performance.now();
    const duration = 680;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // Ease smoothly toward target interactive spotlight
      lightPosRef.current.x += (targetLightRef.current.x - lightPosRef.current.x) * 0.2;
      lightPosRef.current.y += (targetLightRef.current.y - lightPosRef.current.y) * 0.2;
      drawSteleFrame(lightPosRef.current.x, lightPosRef.current.y, p);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, mode, shimmerKey, drawSteleFrame]);

  // Interactive cursor/touch gallery spotlight over the sandstone tablet
  const handleStelePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = steleCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / rect.height));
      targetLightRef.current = { x: nx, y: ny };
      lightPosRef.current = {
        x: lightPosRef.current.x + (nx - lightPosRef.current.x) * 0.35,
        y: lightPosRef.current.y + (ny - lightPosRef.current.y) * 0.35,
      };
      drawSteleFrame(lightPosRef.current.x, lightPosRef.current.y, 1);
    },
    [drawSteleFrame]
  );

  const handleStelePointerLeave = useCallback(() => {
    targetLightRef.current = { x: 0.78, y: 0.16 };
    lightPosRef.current = { x: 0.78, y: 0.16 };
    drawSteleFrame(0.78, 0.16, 1);
  }, [drawSteleFrame]);

  const handleDownloadStele = () => {
    const canvas = steleCanvasRef.current;
    if (!canvas) return;
    khmerAudio.playHoverChime(1.18);
    // Render a crisp gallery-lit frame right before export
    drawSteleFrame(lightPosRef.current.x, lightPosRef.current.y, 1);
    const link = document.createElement("a");
    link.download = `khmer-empire-stele-${stoneFinish}.png`;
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
          /* CHAMBER II: MONOLITHIC CARVED ANGKOR SANDSTONE STELE STUDIO */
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

              {/* Stone Finish Selector */}
              <div>
                <p
                  className={`text-[#d6ab62]/90 ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10px] tracking-[0.2em] uppercase"
                  }`}
                >
                  {isKm ? "ប្រភេទថ្មភក់ និងលោហៈសម័យអង្គរ" : "Angkorian Stone Material"}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(Object.keys(STONE_PALETTES) as StoneFinish[]).map((fid) => {
                    const pal = STONE_PALETTES[fid];
                    const active = stoneFinish === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        onClick={() => {
                          khmerAudio.playHoverChime(1.08);
                          setStoneFinish(fid);
                          setShimmerKey((k) => k + 1);
                        }}
                        className={`flex items-center gap-2.5 border px-3 py-2 text-left transition-all ${
                          active
                            ? "border-[#f0c97a] bg-[#2a1f10] text-[#fff2d4]"
                            : "border-[#d6ab62]/20 bg-[#14100b] text-[#cbb89a]/80 hover:border-[#d6ab62]/50"
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-[#f0c97a]/45"
                          style={{ background: pal.swatch }}
                        />
                        <span
                          className={`truncate ${
                            isKm ? "font-khmer text-[11.5px]" : "font-display text-[9.5px] tracking-[0.12em] uppercase"
                          }`}
                        >
                          {pal.label[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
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
                  maxLength={28}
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
                  maxLength={60}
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
                      { id: "towers", km: "កំពូលប្រាំ", en: "5 Prangs" },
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
                        setShimmerKey((k) => k + 1);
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

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDownloadStele}
                  className={`flex flex-1 items-center justify-center gap-2 border border-[#e6be72]/80 bg-[#2a1f10] px-4 py-3 text-[#fff2d4] transition-colors hover:bg-[#3a2a16] ${
                    isKm
                      ? "font-khmer text-[13px]"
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
                  className="flex items-center justify-center border border-[#d6ab62]/35 bg-[#15100a] px-3.5 text-[#e8c67d] transition-colors hover:border-[#f0c97a] hover:bg-[#241b10]"
                >
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>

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
              <div className="group relative border border-[#d6ab62]/32 bg-[#0b0907] p-2.5 shadow-[0_36px_100px_rgba(0,0,0,0.92)]">
                <canvas
                  ref={steleCanvasRef}
                  onPointerMove={handleStelePointerMove}
                  onPointerLeave={handleStelePointerLeave}
                  className="aspect-[1400/920] w-full cursor-crosshair touch-none"
                />
              </div>
              <p
                className={`mt-2.5 text-center text-[#a69274] ${
                  isKm
                    ? "font-khmer text-[11.5px]"
                    : "font-display text-[9.5px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm
                  ? "អូសកណ្ដុរលើផ្ទាំងថ្ម ដើម្បីផ្លាស់ប្តូរទិសពន្លឺសារមន្ទីរ · 1400×920 HD"
                  : "MOVE CURSOR OVER TABLET TO SHIFT GALLERY RAKING LIGHT · 1400×920 HD"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
