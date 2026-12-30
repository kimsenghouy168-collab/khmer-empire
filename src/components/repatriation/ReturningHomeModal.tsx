"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  X,
  Maximize2,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Landmark,
  Plane,
} from "lucide-react";
import {
  PHNOM_PENH_MUSEUM_COORDS,
  REPATRIATION_EXHIBITS,
  RepatriationExhibit,
} from "@/data/repatriationData";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface ReturningHomeModalProps {
  open: boolean;
  lang: Language;
  onToggleLang: () => void;
  onClose: () => void;
}

/** Generate smooth elevated curve points between two [lng, lat] points for MapLibre projection */
function buildGreatCirclePoints(
  from: [number, number],
  to: [number, number],
  steps = 48
): [number, number][] {
  const pts: [number, number][] = [];
  const dLng = to[0] - from[0];
  const dLat = to[1] - from[1];
  const dist = Math.hypot(dLng, dLat);
  const archLat = Math.min(24, Math.max(4, dist * 0.14));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lng = from[0] + dLng * t;
    const lat = from[1] + dLat * t + Math.sin(t * Math.PI) * archLat;
    pts.push([lng, Math.max(-80, Math.min(80, lat))]);
  }
  return pts;
}

export default function ReturningHomeModal({
  open,
  lang,
  onToggleLang,
  onClose,
}: ReturningHomeModalProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(REPATRIATION_EXHIBITS[0].id);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isKm = lang === "km";
  const selected: RepatriationExhibit = useMemo(
    () => REPATRIATION_EXHIBITS.find((e) => e.id === selectedId) ?? REPATRIATION_EXHIBITS[0],
    [selectedId]
  );

  const stateRef = useRef({ selected, isKm });
  stateRef.current = { selected, isKm };

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxOpen) setLightboxOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lightboxOpen, onClose]);

  /** Pixel-locked 60fps SVG Homecoming Arcs synced directly to MapLibre main-thread map.project() */
  const syncArcs = useCallback(() => {
    const map = mapRef.current;
    const svg = svgRef.current;
    if (!map || !svg) return;

    const { selected: cur, isKm: curIsKm } = stateRef.current;
    const rect = map.getContainer().getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (svg.getAttribute("viewBox") !== `0 0 ${w} ${h}`) {
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    }

    const group = svg.querySelector("#repat-arcs-group") as SVGGElement | null;
    if (!group) return;

    const parts: string[] = [];

    // 1. Background faint arcs for all other exhibits
    for (const item of REPATRIATION_EXHIBITS) {
      if (item.id === cur.id) continue;
      const arcPts = buildGreatCirclePoints(item.abroadCoords, PHNOM_PENH_MUSEUM_COORDS, 36).map(
        (c) => map.project(c)
      );
      const d = arcPts
        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(" ");
      parts.push(
        `<path d="${d}" fill="none" stroke="#d6ab62" stroke-width="1.2" stroke-dasharray="4 5" stroke-opacity="0.24" />`
      );
      const originPt = arcPts[0];
      parts.push(
        `<circle cx="${originPt.x.toFixed(1)}" cy="${originPt.y.toFixed(1)}" r="3.2" fill="#d6ab62" fill-opacity="0.45" />`
      );
    }

    // 2. Active Homecoming Great-Circle Arc (Foreign City -> Phnom Penh)
    const activePts = buildGreatCirclePoints(cur.abroadCoords, PHNOM_PENH_MUSEUM_COORDS, 52).map(
      (c) => map.project(c)
    );
    const activeD = activePts
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

    parts.push(
      `<path d="${activeD}" fill="none" stroke="#f0be64" stroke-width="10" stroke-linecap="round" stroke-opacity="0.3" filter="url(#repatGlow)" />`
    );
    parts.push(
      `<path d="${activeD}" fill="none" stroke="url(#homecomingGrad)" stroke-width="2.8" stroke-linecap="round" />`
    );
    parts.push(
      `<path d="${activeD}" fill="none" stroke="#fff7df" stroke-width="1.8" stroke-dasharray="10 18" stroke-linecap="round" class="repat-arc-flow" />`
    );

    // 3. Domestic Heritage Tether (Phnom Penh -> Original Sanctuary inside Cambodia)
    const ppPt = map.project(PHNOM_PENH_MUSEUM_COORDS);
    const templePt = map.project(cur.originCoords);
    parts.push(
      `<line x1="${ppPt.x.toFixed(1)}" y1="${ppPt.y.toFixed(1)}" x2="${templePt.x.toFixed(1)}" y2="${templePt.y.toFixed(1)}" stroke="#8de0b2" stroke-width="1.8" stroke-dasharray="3 3" stroke-opacity="0.85" />`
    );

    // 4. Overseas City Beacon + Label
    const startPt = activePts[0];
    const cityLabel = cur.abroadCity[curIsKm ? "km" : "en"].split(" ·")[0];
    const cityBoxW = Math.max(110, cityLabel.length * 7.2 + 24);
    parts.push(
      `<circle cx="${startPt.x.toFixed(1)}" cy="${startPt.y.toFixed(1)}" r="10" fill="rgba(240,190,100,0.22)" stroke="#f2cd82" stroke-width="1.2" />`
    );
    parts.push(
      `<circle cx="${startPt.x.toFixed(1)}" cy="${startPt.y.toFixed(1)}" r="4.5" fill="#fff1cc" />`
    );
    parts.push(
      `<g transform="translate(${startPt.x.toFixed(1)}, ${(startPt.y - 22).toFixed(1)})">
        <rect x="${(-cityBoxW / 2).toFixed(1)}" y="-13" width="${cityBoxW.toFixed(1)}" height="24" rx="12" fill="rgba(16,12,8,0.9)" stroke="rgba(240,190,100,0.65)" stroke-width="1" />
        <text x="0" y="3" text-anchor="middle" fill="#f7e6c4" font-size="11" class="${curIsKm ? "font-khmer" : "font-display"}">${cityLabel}</text>
      </g>`
    );

    // 5. Phnom Penh National Museum Destination Beacon
    const ppLabel = curIsKm ? "សារមន្ទីរជាតិ · ភ្នំពេញ" : "National Museum · Phnom Penh";
    const ppBoxW = Math.max(150, ppLabel.length * 7.0 + 26);
    parts.push(
      `<circle cx="${ppPt.x.toFixed(1)}" cy="${ppPt.y.toFixed(1)}" r="14" fill="rgba(122,209,159,0.2)" stroke="#8de0b2" stroke-width="1.3" />`
    );
    parts.push(
      `<circle cx="${ppPt.x.toFixed(1)}" cy="${ppPt.y.toFixed(1)}" r="5.2" fill="#b4f5d0" stroke="#0d1a13" stroke-width="1.6" />`
    );
    parts.push(
      `<g transform="translate(${ppPt.x.toFixed(1)}, ${(ppPt.y + 26).toFixed(1)})">
        <rect x="${(-ppBoxW / 2).toFixed(1)}" y="-12" width="${ppBoxW.toFixed(1)}" height="24" rx="12" fill="rgba(12,24,18,0.94)" stroke="rgba(141,224,178,0.75)" stroke-width="1" />
        <text x="0" y="4" text-anchor="middle" fill="#d9f9e7" font-size="11" class="${curIsKm ? "font-khmer" : "font-display"}">${ppLabel}</text>
      </g>`
    );

    // 6. Mid-Arc Homecoming Year Pill
    const midPt = activePts[Math.floor(activePts.length * 0.48)];
    const midText = curIsKm
      ? `វិលត្រឡប់ ${cur.returnYear} · ${cur.distanceKm.toLocaleString()} គ.ម`
      : `RETURNED ${cur.returnYear} · ${cur.distanceKm.toLocaleString()} KM`;
    const midW = Math.max(160, midText.length * 6.8 + 26);
    parts.push(
      `<g transform="translate(${midPt.x.toFixed(1)}, ${(midPt.y - 18).toFixed(1)})">
        <rect x="${(-midW / 2).toFixed(1)}" y="-12" width="${midW.toFixed(1)}" height="24" rx="12" fill="rgba(26,18,9,0.92)" stroke="#f2cd82" stroke-width="1" />
        <text x="0" y="4" text-anchor="middle" fill="#ffefc9" font-size="10.5" class="${curIsKm ? "font-khmer" : "font-display"}">${midText}</text>
      </g>`
    );

    group.innerHTML = parts.join("");
  }, []);

  const flyToExhibitArc = useCallback((exhibit: RepatriationExhibit) => {
    const map = mapRef.current;
    if (!map) return;

    const minLng = Math.min(exhibit.abroadCoords[0], PHNOM_PENH_MUSEUM_COORDS[0]);
    const maxLng = Math.max(exhibit.abroadCoords[0], PHNOM_PENH_MUSEUM_COORDS[0]);
    const minLat = Math.min(exhibit.abroadCoords[1], PHNOM_PENH_MUSEUM_COORDS[1]);
    const maxLat = Math.max(exhibit.abroadCoords[1], PHNOM_PENH_MUSEUM_COORDS[1]);

    const isDesktop = window.innerWidth >= 768;
    map.fitBounds(
      [
        [minLng, Math.max(-50, minLat - 6)],
        [maxLng, Math.min(68, maxLat + 14)],
      ],
      {
        padding: isDesktop
          ? { top: 100, bottom: 90, left: 60, right: 490 }
          : { top: 90, bottom: 320, left: 32, right: 32 },
        maxZoom: 4.2,
        duration: 1350,
      }
    );
  }, []);

  // Initialize MapLibre GL World Map
  useEffect(() => {
    if (!open || !mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          esriDark: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 12,
          },
          esriRelief: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 10,
          },
        },
        layers: [
          {
            id: "repat-base",
            type: "raster",
            source: "esriDark",
            paint: {
              "raster-brightness-min": 0.04,
              "raster-brightness-max": 0.84,
              "raster-contrast": 0.24,
              "raster-saturation": -0.25,
            },
          },
          {
            id: "repat-relief",
            type: "raster",
            source: "esriRelief",
            paint: {
              "raster-opacity": 0.18,
              "raster-brightness-max": 0.65,
              "raster-saturation": -0.5,
            },
          },
        ],
      },
      center: [42, 30],
      zoom: 2.1,
      minZoom: 1.4,
      maxZoom: 10,
      renderWorldCopies: false,
      attributionControl: false,
    });

    map.on("render", syncArcs);
    map.on("move", syncArcs);
    map.on("resize", syncArcs);

    map.on("load", () => {
      setMapReady(true);
      syncArcs();
      flyToExhibitArc(REPATRIATION_EXHIBITS[0]);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [open, syncArcs, flyToExhibitArc]);

  useEffect(() => {
    if (!mapReady) return;
    syncArcs();
    flyToExhibitArc(selected);
  }, [selected, lang, mapReady, syncArcs, flyToExhibitArc]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Returning Home — Repatriated Khmer Treasures Exhibition"
    >
      <style jsx global>{`
        .repat-map-wrap .maplibregl-canvas {
          filter: sepia(0.36) hue-rotate(-10deg) contrast(1.08) brightness(0.92);
        }
        @keyframes repatArcFlow {
          from {
            stroke-dashoffset: 56;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        .repat-arc-flow {
          animation: repatArcFlow 2.1s linear infinite;
        }
      `}</style>

      {/* Full-Bleed Real World Provenance Map */}
      <div className="repat-map-wrap relative h-full w-full overflow-hidden">
        <div ref={mapContainerRef} className="h-full w-full touch-auto" />

        {/* Pixel-Locked 60fps Great-Circle Homecoming Arcs Overlay */}
        <svg
          ref={svgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id="homecomingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f0be64" />
              <stop offset="65%" stopColor="#ffe5a3" />
              <stop offset="100%" stopColor="#8de0b2" />
            </linearGradient>
            <filter id="repatGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <g id="repat-arcs-group" />
        </svg>

        {/* Soft Museum Vignette */}
        <div className="pointer-events-none absolute inset-0 z-[7] bg-[radial-gradient(ellipse_85%_80%_at_38%_50%,transparent_48%,rgba(7,6,5,0.72)_100%)]" />

        {/* TOP FLOATING HEADER BAR */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-7 sm:py-5">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#d6ab62]/28 bg-[#0f0c08]/88 px-4 py-2 backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#8de0b2]" />
            <div className="flex items-baseline gap-2.5">
              <h2
                className={`text-[#f6e8cc] ${
                  isKm
                    ? "font-khmer text-[13.5px] font-medium sm:text-[15.5px]"
                    : "font-display text-[11.5px] tracking-[0.2em] uppercase sm:text-[13px]"
                }`}
              >
                {isKm ? "រតនសម្បត្តិវិលត្រឡប់មកមាតុភូមិ" : "RETURNING HOME"}
              </h2>
              <span className="hidden font-display text-[10.5px] tracking-[0.16em] text-[#8de0b2]/90 sm:inline">
                2,200+ ARTIFACTS · 1996–2026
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
              aria-label="Close Repatriation Exhibition"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 text-[#f4e2be] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* BOTTOM-LEFT EXHIBITION SUMMARY CARD (Desktop) */}
        <div className="pointer-events-auto absolute bottom-5 left-5 z-20 hidden max-w-md rounded-2xl border border-[#d6ab62]/24 bg-[#0d0a07]/90 px-5 py-4 backdrop-blur-xl md:block">
          <div className="flex items-center gap-2 text-[#8de0b2]">
            <Landmark className="h-4 w-4" />
            <span
              className={
                isKm
                  ? "font-khmer text-[12px]"
                  : "font-display text-[10px] tracking-[0.22em] uppercase"
              }
            >
              {isKm ? "សារមន្ទីរជាតិកម្ពុជា · រាជធានីភ្នំពេញ" : "NATIONAL MUSEUM OF CAMBODIA · PHNOM PENH"}
            </span>
          </div>
          <p
            className={`mt-2 text-[#dfd0b4]/88 ${
              isKm ? "font-khmer text-[12.5px] leading-[1.8]" : "text-[12.5px] leading-relaxed"
            }`}
          >
            {isKm
              ? "ចាប់ពីឆ្នាំ ១៩៩៦ មក រតនសម្បត្តិបុរាណខ្មែរជាង ២.២០០ វត្ថុ ត្រូវបានទាមទារពីសារមន្ទីរ និងការប្រមូលផ្ដុំទូទាំងពិភពលោក វិលមកផ្ទះវិញជាមោទនភាព និងយុត្តិធម៌ប្រវត្តិសាស្ត្រ។"
              : "Since 1996, over 2,200 looted Khmer sandstone statues, bronzes, and royal gold regalia have journeyed home from museums worldwide to Phnom Penh."}
          </p>
        </div>

        {/* RIGHT CURATORIAL EXHIBITION DRAWER — CRISP REAL MUSEUM PHOTOGRAPHY + PROVENANCE */}
        <aside
          className={`pointer-events-auto absolute bottom-0 right-0 z-20 flex max-h-[64dvh] w-full flex-col border-t border-[#d6ab62]/25 bg-[#0c0a07]/96 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:bottom-5 md:right-5 md:top-[76px] md:max-h-none md:w-[440px] md:rounded-2xl md:border lg:w-[470px] ${
            drawerOpen
              ? "translate-y-0 md:translate-x-0"
              : "translate-y-[calc(100%-54px)] md:translate-x-[calc(100%+24px)] md:translate-y-0"
          }`}
        >
          {/* Desktop Collapse Handle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? "Collapse exhibition drawer" : "Expand exhibition drawer"}
            className="hidden h-10 w-7 items-center justify-center rounded-l-lg border border-r-0 border-[#d6ab62]/30 bg-[#0f0c08]/90 text-[#e6be72] md:absolute md:-left-7 md:top-10 md:flex"
          >
            {drawerOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          {/* Mobile Drawer Handle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="flex shrink-0 items-center justify-between border-b border-[#d6ab62]/15 px-4 py-3 md:hidden"
          >
            <span className={`truncate pr-3 text-[#f6e8cc] ${isKm ? "font-khmer text-[13px]" : "font-display text-[12.5px]"}`}>
              {selected.title[lang]}
            </span>
            <span className="shrink-0 text-[11px] text-[#d6ab62]">
              {drawerOpen ? (isKm ? "បិទចុះ ↓" : "Hide ↓") : isKm ? "មើលពិព័រណ៍ ↑" : "Exhibit ↑"}
            </span>
          </button>

          <div className="museum-scroll flex-1 touch-auto overflow-y-auto">
            {/* Museum Spotlight Photography Stage (Preserves Full Uncropped Sculpture + 1-Tap Zoom Lightbox!) */}
            <div className="group relative flex h-[285px] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_75%_85%_at_50%_45%,#221c15_0%,#0c0a07_88%)] sm:h-[325px]">
              <img
                key={selected.id}
                src={selected.photo}
                alt={selected.title[lang]}
                className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.02] ${
                  selected.photoFit === "contain" ? "object-contain p-3" : "object-cover"
                }`}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0c0a07] to-transparent" />

              {/* Top Left Catalog Number */}
              <span className="absolute left-3.5 top-3.5 rounded-full border border-[#d6ab62]/30 bg-[#0d0a07]/80 px-2.5 py-0.5 font-display text-[9.5px] tracking-[0.2em] text-[#e6c47c] backdrop-blur-md">
                {selected.catalogNo}
              </span>

              {/* Top Right Lightbox Fullscreen Inspect Button */}
              <button
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.16);
                  setLightboxOpen(true);
                }}
                aria-label="Inspect full-resolution photograph"
                className="absolute right-3.5 top-3.5 flex items-center gap-1.5 rounded-full border border-[#d6ab62]/35 bg-[#0d0a07]/80 px-2.5 py-1 text-[10px] text-[#f3e2c2] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#241b10]"
              >
                <Maximize2 className="h-3 w-3 text-[#e6be72]" />
                <span className={isKm ? "font-khmer" : "font-display tracking-wider uppercase"}>
                  {isKm ? "ពង្រីកមើល" : "Inspect"}
                </span>
              </button>

              {/* Bottom Homecoming Badge */}
              <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-[10.5px]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8de0b2]/45 bg-[#102319]/90 px-2.5 py-0.5 text-[#aef2cc] backdrop-blur-sm">
                  <Plane className="h-3 w-3" />
                  <span className={isKm ? "font-khmer" : "font-display tracking-wider"}>
                    {isKm
                      ? `វិលត្រឡប់ ${selected.returnYear} · ${selected.distanceKm.toLocaleString()} គ.ម`
                      : `RETURNED ${selected.returnYear} · ${selected.distanceKm.toLocaleString()} KM`}
                  </span>
                </span>
              </div>
            </div>

            {/* Curatorial Essay & Provenance Timeline */}
            <div className="p-5 sm:p-6">
              <p
                className={`text-[#d6ab62] ${
                  isKm ? "font-khmer text-[11.5px]" : "font-display text-[10px] tracking-[0.2em] uppercase"
                }`}
              >
                {selected.subtitle[lang]}
              </p>

              <h3
                className={`mt-1.5 text-[#faf0dc] ${
                  isKm
                    ? "font-khmer text-[20px] font-medium leading-snug sm:text-[21px]"
                    : "font-display text-[21px] leading-snug tracking-[0.04em]"
                }`}
              >
                {selected.title[lang]}
              </h3>

              {/* Origin & Material Metadata Row */}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-[#bfa886]">
                <span className={isKm ? "font-khmer" : ""}>
                  {isKm ? "ប្រភព៖ " : "Origin: "}
                  <strong className="font-normal text-[#ead7b5]">{selected.originSite[lang]}</strong>
                </span>
                <span className="text-[#d6ab62]/30">•</span>
                <span className={isKm ? "font-khmer" : ""}>{selected.material[lang]}</span>
              </div>

              <div className="my-4 h-[1px] w-full bg-gradient-to-r from-[#d6ab62]/35 via-[#d6ab62]/12 to-transparent" />

              <p
                className={`text-[#dfd0b4]/92 ${
                  isKm
                    ? "font-khmer text-[13.5px] leading-[1.9]"
                    : "font-editorial text-[17.5px] leading-[1.6]"
                }`}
              >
                {selected.story[lang]}
              </p>

              <p
                className={`mt-3.5 border-l-2 border-[#8de0b2]/60 pl-3.5 text-[#cde9d9]/90 ${
                  isKm
                    ? "font-khmer text-[12.5px] leading-[1.8]"
                    : "text-[12.5px] leading-relaxed"
                }`}
              >
                {selected.reunificationNote[lang]}
              </p>

              {/* 4-Step Provenance Journey Chronology */}
              <div className="mt-5 border-t border-[#d6ab62]/15 pt-4">
                <p
                  className={`mb-3 text-[#d6ab62]/90 ${
                    isKm ? "font-khmer text-[11.5px]" : "font-display text-[9.5px] tracking-[0.24em] uppercase"
                  }`}
                >
                  {isKm ? "កាលប្បវត្តិដំណើរវិលត្រឡប់" : "PROVENANCE & HOMECOMING TIMELINE"}
                </p>
                <ol className="relative ml-1.5 space-y-3 border-l border-[#d6ab62]/25 pl-4">
                  {selected.timeline.map((step, idx) => {
                    const isLast = idx === selected.timeline.length - 1;
                    return (
                      <li key={idx} className="relative">
                        <span
                          className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border ${
                            isLast
                              ? "border-[#8de0b2] bg-[#8de0b2] shadow-[0_0_10px_#8de0b2]"
                              : "border-[#d6ab62] bg-[#14100b]"
                          }`}
                        />
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-[10.5px] tracking-wider text-[#e6be72]">
                            {step.year[lang]}
                          </span>
                          <span
                            className={`text-[#f6e8cc] ${
                              isKm ? "font-khmer text-[12.5px] font-medium" : "text-[12.5px] font-medium"
                            }`}
                          >
                            {step.label[lang]}
                          </span>
                        </div>
                        <p
                          className={`mt-0.5 text-[#cbb89a]/80 ${
                            isKm ? "font-khmer text-[11.5px] leading-[1.7]" : "text-[11.5px]"
                          }`}
                        >
                          {step.detail[lang]}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <p className="mt-4 text-[10px] text-[#8f7c61]">
                {selected.photoCredit}
              </p>

              {/* 6-Exhibit Real Museum Photo Strip */}
              <div className="mt-5 border-t border-[#d6ab62]/15 pt-4">
                <p
                  className={`mb-2.5 text-[#bfa886]/80 ${
                    isKm ? "font-khmer text-[11px]" : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                  }`}
                >
                  {isKm ? "រតនសម្បត្តិពិព័រណ៍ទាំង ៦" : "6 FEATURED EXHIBITS"}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {REPATRIATION_EXHIBITS.map((ex) => {
                    const active = ex.id === selected.id;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => {
                          khmerAudio.playHoverChime(1.1);
                          setSelectedId(ex.id);
                        }}
                        className={`group relative aspect-[4/3] overflow-hidden rounded-lg border bg-[#14100b] text-left transition-all ${
                          active
                            ? "border-[#f2cd82] ring-1 ring-[#f2cd82]/50"
                            : "border-[#d6ab62]/18 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={ex.photo}
                          alt={ex.title[lang]}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                        <span className="absolute right-1.5 top-1 rounded bg-[#0c1a13]/85 px-1.5 py-0.5 font-display text-[8.5px] text-[#9de6bc]">
                          {ex.returnYear}
                        </span>
                        <span
                          className={`absolute bottom-1 left-1.5 right-1.5 truncate text-[10px] text-[#f5e7cc] ${
                            isKm ? "font-khmer" : "font-display text-[8.5px]"
                          }`}
                        >
                          {ex.title[lang].split(" (")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* FULLSCREEN ARCHIVAL PHOTOGRAPH LIGHTBOX */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#050403]/96 p-4 backdrop-blur-xl sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photograph inspection"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#d6ab62]/45 bg-[#120e09] text-[#f5e3be] hover:border-[#f0c97a]"
          >
            <X className="h-4 w-4" />
          </button>
          <img
            src={selected.photo}
            alt={selected.title[lang]}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82dvh] max-w-[92vw] rounded-lg border border-[#d6ab62]/25 object-contain shadow-2xl"
          />
          <p
            className={`mt-4 text-center text-[#f3e2c2] ${
              isKm ? "font-khmer text-[14px]" : "font-display text-[13px] tracking-[0.12em]"
            }`}
          >
            {selected.title[lang]} · {selected.subtitle[lang]}
          </p>
        </div>
      )}
    </div>
  );
}
