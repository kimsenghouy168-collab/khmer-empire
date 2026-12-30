"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  X,
  Play,
  Pause,
  Crosshair,
  Globe,
  Layers,
  Route,
  Box,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import {
  ATLAS_ERAS,
  ATLAS_HIGHWAYS,
  ATLAS_SITES,
  AtlasSite,
} from "@/data/empireAtlasData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";

interface ImperialAtlasModalProps {
  open: boolean;
  lang: Language;
  onToggleLang: () => void;
  onOpen3DMonument: (id: MonumentId) => void;
  onClose: () => void;
}

/** Smooth closed geographic polygon via Chaikin subdivision so historical borders look organic, never boxy */
function smoothGeoRing(ring: [number, number][], iterations = 3): [number, number][] {
  let pts = ring.slice(0, -1); // remove closing duplicate
  for (let it = 0; it < iterations; it++) {
    const next: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    pts = next;
  }
  return [...pts, pts[0]];
}

/** Smooth open polyline for Ancient Royal Highways */
function smoothLine(coords: [number, number][], iterations = 2): [number, number][] {
  let pts = coords;
  for (let it = 0; it < iterations; it++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

export default function ImperialAtlasModal({
  open,
  lang,
  onToggleLang,
  onOpen3DMonument,
  onClose,
}: ImperialAtlasModalProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlaySvgRef = useRef<SVGSVGElement | null>(null);
  const markersRef = useRef<{ site: AtlasSite; marker: maplibregl.Marker; el: HTMLButtonElement }[]>([]);

  const [mapReady, setMapReady] = useState(false);
  const [eraIndex, setEraIndex] = useState(4); // 1181 CE Peak Empire
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>("angkor-wat");
  const [basemapMode, setBasemapMode] = useState<"antique" | "satellite">("antique");
  const [showHighways, setShowHighways] = useState(true);
  const [focusedHighwayId, setFocusedHighwayId] = useState<string | null>(null);
  const [currentZoom, setCurrentZoom] = useState(6.2);
  const [drawerOpen, setDrawerOpen] = useState(true);

  const isKm = lang === "km";
  const era = ATLAS_ERAS[eraIndex];
  const selectedSite = useMemo(
    () => ATLAS_SITES.find((s) => s.id === selectedSiteId) ?? ATLAS_SITES[0],
    [selectedSiteId]
  );

  // Refs synced for 60fps zero-react-re-render MapLibre projection updates
  const overlayStateRef = useRef({
    era,
    showHighways,
    focusedHighwayId,
    basemapMode,
    isKm,
    lang,
  });
  overlayStateRef.current = {
    era,
    showHighways,
    focusedHighwayId,
    basemapMode,
    isKm,
    lang,
  };

  /** Pixel-locked 60fps SVG vector renderer synced directly to MapLibre's main-thread map.project() */
  const syncVectorOverlay = useCallback(() => {
    const map = mapRef.current;
    const svg = overlaySvgRef.current;
    if (!map || !svg) return;

    const {
      era: curEra,
      showHighways: curShowHw,
      focusedHighwayId: curFocused,
      basemapMode: curMode,
      isKm: curIsKm,
      lang: curLang,
    } = overlayStateRef.current;

    const rect = map.getContainer().getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (svg.getAttribute("viewBox") !== `0 0 ${w} ${h}`) {
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    }

    // 1. Project smoothed Imperial Territory polygon
    const ringPts = smoothGeoRing(curEra.territoryRing, 3).map((coord) => {
      const p = map.project(coord);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    });
    const polyEl = svg.querySelector("#atlas-territory-poly") as SVGPolygonElement | null;
    const polyGlowEl = svg.querySelector("#atlas-territory-glow") as SVGPolygonElement | null;
    if (polyEl && polyGlowEl) {
      const ptsStr = ringPts.join(" ");
      polyEl.setAttribute("points", ptsStr);
      polyGlowEl.setAttribute("points", ptsStr);
      polyEl.setAttribute("fill-opacity", curMode === "satellite" ? "0.08" : "0.14");
    }

    // 2. Project active Ancient Royal Highways + Dharmasala Rest-House dots
    const hwGroup = svg.querySelector("#atlas-highways-group") as SVGGElement | null;
    if (!hwGroup) return;

    const activeHwIds = new Set(curEra.activeHighwayIds);
    const visibleHws = curShowHw
      ? ATLAS_HIGHWAYS.filter((hw) => activeHwIds.has(hw.id))
      : [];

    if (visibleHws.length === 0) {
      hwGroup.innerHTML = "";
      return;
    }

    const parts: string[] = [];
    for (const hw of visibleHws) {
      const isFocused = curFocused === hw.id;
      const isDimmed = curFocused !== null && !isFocused;
      const smoothCoords = smoothLine(hw.coordinates, 2);
      const projected = smoothCoords.map((c) => map.project(c));
      const d = projected
        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(" ");

      const baseOpacity = isDimmed ? 0.32 : 1;

      // Wide ambient warm amber glow
      parts.push(
        `<path d="${d}" fill="none" stroke="#ff9a2e" stroke-width="${
          isFocused ? 14 : 9
        }" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${
          (isFocused ? 0.45 : 0.28) * baseOpacity
        }" filter="url(#roadGlow)" />`
      );
      // Solid bright golden imperial highway core
      parts.push(
        `<path d="${d}" fill="none" stroke="${
          isFocused ? "#fff1c7" : "#ffbd59"
        }" stroke-width="${isFocused ? 3.8 : 2.6}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${
          0.95 * baseOpacity
        }" />`
      );
      // Animated flowing gold courier dash along the road
      parts.push(
        `<path d="${d}" fill="none" stroke="#fff9e6" stroke-width="${
          isFocused ? 2.2 : 1.5
        }" stroke-linecap="round" stroke-dasharray="8 16" stroke-opacity="${
          0.9 * baseOpacity
        }" class="atlas-road-flow" />`
      );

      // Dharmasala ancient rest-house stone markers along the corridor
      for (let i = 1; i < projected.length - 1; i += 2) {
        const pt = projected[i];
        parts.push(
          `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${
            isFocused ? 4.4 : 3.2
          }" fill="#fff3cf" stroke="#a65214" stroke-width="1.6" opacity="${baseOpacity}" />`
        );
      }

      // Floating distance & rest-house label right on the focused highway midpoint!
      if (isFocused) {
        const midPt = projected[Math.floor(projected.length / 2)];
        const labelText = curIsKm
          ? `${hw.name.km.split(" (")[0]} · ${hw.lengthKm} គ.ម · ធម្មសាលា ${hw.restHouses}`
          : `${hw.name[curLang].split(" (")[0]} · ${hw.lengthKm} km · ${hw.restHouses} Rest Houses`;
        const boxW = Math.max(190, labelText.length * (curIsKm ? 7.6 : 7.0) + 28);
        parts.push(
          `<g transform="translate(${midPt.x.toFixed(1)}, ${(midPt.y - 26).toFixed(1)})">
            <rect x="${(-boxW / 2).toFixed(1)}" y="-14" width="${boxW.toFixed(
            1
          )}" height="28" rx="14" fill="rgba(22, 14, 7, 0.94)" stroke="#ffbe5c" stroke-width="1.2" />
            <text x="0" y="4" text-anchor="middle" fill="#fff3d1" font-size="11.5" class="${
              curIsKm ? "font-khmer" : "font-display"
            }">${labelText}</text>
          </g>`
        );
      }
    }

    hwGroup.innerHTML = parts.join("");
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Auto-play dynasty timeline
  useEffect(() => {
    if (!open || !isPlaying) return;
    const id = window.setInterval(() => {
      setEraIndex((prev) => (prev + 1) % ATLAS_ERAS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [open, isPlaying]);

  const flyToSite = useCallback((site: AtlasSite) => {
    const map = mapRef.current;
    if (!map) return;
    const targetZoom = site.isGreaterAngkor ? 11.4 : 8.8;
    map.flyTo({
      center: site.coords,
      zoom: targetZoom,
      pitch: site.isGreaterAngkor ? 42 : 28,
      bearing: site.isGreaterAngkor ? -8 : 0,
      duration: 1500,
      essential: true,
    });
  }, []);

  const flyToEmpireOverview = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [104.35, 13.65],
      zoom: 6.1,
      pitch: 20,
      bearing: 0,
      duration: 1350,
      essential: true,
    });
  }, []);

  const flyToGreaterAngkor = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    setFocusedHighwayId(null);
    map.flyTo({
      center: [103.93, 13.48],
      zoom: 10.8,
      pitch: 38,
      bearing: -6,
      duration: 1450,
      essential: true,
    });
  }, []);

  const flyToHighway = useCallback((hwId: string | null) => {
    const map = mapRef.current;
    if (!map) return;
    setFocusedHighwayId(hwId);
    if (!hwId) {
      map.flyTo({
        center: [104.1, 14.02],
        zoom: 6.75,
        pitch: 24,
        bearing: 0,
        duration: 1200,
        essential: true,
      });
      return;
    }
    const hw = ATLAS_HIGHWAYS.find((h) => h.id === hwId);
    if (!hw) return;
    const mid = hw.coordinates[Math.floor(hw.coordinates.length / 2)];
    map.flyTo({
      center: mid,
      zoom: 7.45,
      pitch: 30,
      bearing: 0,
      duration: 1250,
      essential: true,
    });
  }, []);

  const handleToggleHighways = useCallback(() => {
    khmerAudio.playHoverChime(1.1);
    setShowHighways((prev) => {
      const next = !prev;
      if (next) {
        // If user is on 802 CE (before highways existed), jump smoothly to 1181 CE peak network
        if (ATLAS_ERAS[eraIndex].activeHighwayIds.length === 0) {
          setEraIndex(4);
        }
        // Frame the Royal Highway corridor so the roads are immediately visible!
        const map = mapRef.current;
        if (map && map.getZoom() > 8.4) {
          map.flyTo({
            center: [104.1, 14.02],
            zoom: 6.75,
            pitch: 24,
            bearing: 0,
            duration: 1250,
            essential: true,
          });
        }
      } else {
        setFocusedHighwayId(null);
      }
      return next;
    });
  }, [eraIndex]);

  // Initialize MapLibre GL WebGL Map once modal opens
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
            maxzoom: 16,
            attribution: "© Esri",
          },
          esriRelief: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 13,
            attribution: "© Esri",
          },
          esriSatellite: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 17,
            attribution: "© Esri World Imagery",
          },
        },
        layers: [
          {
            id: "base-antique",
            type: "raster",
            source: "esriDark",
            paint: {
              "raster-opacity": 1,
              "raster-brightness-min": 0.04,
              "raster-brightness-max": 0.85,
              "raster-contrast": 0.24,
              "raster-saturation": -0.2,
            },
          },
          {
            id: "base-relief-overlay",
            type: "raster",
            source: "esriRelief",
            paint: {
              "raster-opacity": 0.22,
              "raster-brightness-max": 0.72,
              "raster-contrast": 0.35,
              "raster-saturation": -0.45,
            },
          },
          {
            id: "base-satellite",
            type: "raster",
            source: "esriSatellite",
            paint: {
              "raster-opacity": 0,
              "raster-saturation": -0.18,
              "raster-contrast": 0.1,
              "raster-brightness-max": 0.9,
            },
          },
        ],
      },
      center: [104.35, 13.65],
      zoom: 6.1,
      minZoom: 4.8,
      maxZoom: 16.5,
      pitch: 20,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");

    map.on("zoom", () => {
      setCurrentZoom(map.getZoom());
    });

    // Keep SVG territory & royal roads pixel-locked on every frame of pan, zoom, pitch & flyTo!
    map.on("render", syncVectorOverlay);
    map.on("move", syncVectorOverlay);
    map.on("resize", syncVectorOverlay);

    map.on("load", () => {
      // Create interactive HTML markers for all 12 temples
      markersRef.current = ATLAS_SITES.map((site) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "atlas-pin group";
        el.setAttribute("aria-label", site.name.en);

        el.innerHTML = `
          <span class="atlas-pin-ring"></span>
          <span class="atlas-pin-dot"></span>
          <span class="atlas-pin-label"></span>
        `;

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          khmerAudio.playHoverChime(1.14);
          setSelectedSiteId(site.id);
          setDrawerOpen(true);
          flyToSite(site);
        });

        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(site.coords)
          .addTo(map);

        return { site, marker, el };
      });

      setMapReady(true);
      syncVectorOverlay();
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [open, flyToSite, syncVectorOverlay]);

  // Immediately re-project SVG Empire Territory & Royal Highways whenever era, toggle, focus, or language changes
  useEffect(() => {
    if (!mapReady) return;
    syncVectorOverlay();
  }, [era, showHighways, focusedHighwayId, basemapMode, lang, mapReady, syncVectorOverlay]);

  // Switch between Antique Dark Relief Cartography & Real Satellite Imagery
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const isSat = basemapMode === "satellite";
    map.setPaintProperty("base-antique", "raster-opacity", isSat ? 0 : 1);
    map.setPaintProperty("base-relief-overlay", "raster-opacity", isSat ? 0 : 0.22);
    map.setPaintProperty("base-satellite", "raster-opacity", isSat ? 1 : 0);
  }, [basemapMode, mapReady]);

  // Smart decluttered labels on markers (ZERO overlap at regional zoom; full Siem Reap labels on zoom-in!)
  useEffect(() => {
    if (!mapReady) return;
    const activeSet = new Set(era.activeSiteIds);
    const zoomedIntoAngkor = currentZoom >= 9.4;

    markersRef.current.forEach(({ site, el }) => {
      const isSelected = site.id === selectedSiteId;
      const isActiveInEra = activeSet.has(site.id);

      // At regional zoom (< 9.4), suppress secondary Siem Reap cluster pins so labels NEVER collide!
      const isHiddenInCluster =
        !zoomedIntoAngkor &&
        site.isGreaterAngkor &&
        site.id !== "angkor-wat" &&
        !isSelected;

      el.style.display = isHiddenInCluster ? "none" : "flex";
      el.style.opacity = isActiveInEra || isSelected ? "1" : "0.38";
      el.dataset.selected = String(isSelected);
      el.dataset.capital = String(site.category === "capital");

      const labelEl = el.querySelector(".atlas-pin-label") as HTMLSpanElement | null;
      if (labelEl) {
        if (!zoomedIntoAngkor && site.id === "angkor-wat" && !isSelected) {
          labelEl.textContent = isKm ? "អង្គរ · ៥ ប្រាសាទ" : "Angkor · 5 Sites";
        } else {
          labelEl.textContent = site.name[lang].split(" (")[0].split(" ·")[0];
        }
        labelEl.className = `atlas-pin-label ${isKm ? "font-khmer" : "font-display"}`;
      }
    });
  }, [era, selectedSiteId, lang, isKm, currentZoom, mapReady]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Khmer Empire Interactive WebGL Atlas"
    >
      {/* Inline scoped styling for crisp MapLibre pins & warm antique map toning */}
      <style jsx global>{`
        .atlas-map-antique .maplibregl-canvas {
          filter: sepia(0.38) hue-rotate(-10deg) contrast(1.08) brightness(0.92);
        }
        .atlas-map-satellite .maplibregl-canvas {
          filter: sepia(0.14) contrast(1.06) brightness(0.92);
        }
        .maplibregl-ctrl-group {
          background: rgba(16, 13, 9, 0.88) !important;
          border: 1px solid rgba(214, 171, 98, 0.28) !important;
          border-radius: 999px !important;
          overflow: hidden;
          margin-top: 76px !important;
          margin-left: 20px !important;
          backdrop-filter: blur(10px);
        }
        @media (max-width: 767px) {
          .maplibregl-ctrl-group {
            display: none !important;
          }
        }
        .maplibregl-ctrl-group button {
          background: transparent !important;
          width: 34px !important;
          height: 34px !important;
          border-color: rgba(214, 171, 98, 0.16) !important;
        }
        .maplibregl-ctrl-icon {
          filter: invert(84%) sepia(24%) saturate(580%) hue-rotate(3deg) brightness(98%);
        }
        .maplibregl-marker {
          z-index: 12;
        }
        .atlas-pin {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 0;
          outline: none;
        }
        .atlas-pin-dot {
          width: 10px;
          height: 10px;
          border-radius: 9999px;
          background: #d6ab62;
          border: 2px solid #0d0a07;
          box-shadow: 0 0 12px rgba(214, 171, 98, 0.75);
          transition: transform 0.25s ease, background 0.25s ease;
        }
        .atlas-pin[data-capital="true"] .atlas-pin-dot {
          width: 12px;
          height: 12px;
          background: #f3d084;
        }
        .atlas-pin[data-selected="true"] .atlas-pin-dot {
          width: 14px;
          height: 14px;
          background: #fff2cf;
          box-shadow: 0 0 22px rgba(255, 224, 150, 0.95);
        }
        .atlas-pin-ring {
          position: absolute;
          width: 28px;
          height: 28px;
          border-radius: 9999px;
          border: 1px solid rgba(242, 205, 130, 0.55);
          opacity: 0;
          transform: scale(0.7);
          transition: all 0.3s ease;
        }
        .atlas-pin:hover .atlas-pin-ring,
        .atlas-pin[data-selected="true"] .atlas-pin-ring {
          opacity: 1;
          transform: scale(1.15);
        }
        .atlas-pin-label {
          position: absolute;
          top: -26px;
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          font-size: 11px;
          letter-spacing: 0.04em;
          color: #f3e4c6;
          background: rgba(12, 10, 7, 0.84);
          border: 1px solid rgba(214, 171, 98, 0.32);
          padding: 2px 8px;
          border-radius: 999px;
          backdrop-filter: blur(6px);
          pointer-events: none;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.65);
        }
        .atlas-pin[data-selected="true"] .atlas-pin-label {
          background: rgba(42, 30, 14, 0.94);
          border-color: rgba(245, 209, 134, 0.85);
          color: #fff6df;
          top: -30px;
          font-size: 12px;
        }
        @keyframes roadFlowDash {
          from {
            stroke-dashoffset: 48;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        .atlas-road-flow {
          animation: roadFlowDash 1.9s linear infinite;
        }
      `}</style>

      {/* Full-Bleed Real WebGL MapLibre Canvas */}
      <div
        className={`relative h-full w-full overflow-hidden ${
          basemapMode === "satellite" ? "atlas-map-satellite" : "atlas-map-antique"
        }`}
      >
        <div ref={mapContainerRef} className="h-full w-full touch-auto" />

        {/* Pixel-Locked 60fps SVG Vector Overlay (Empire Frontier + Animated Glowing Royal Highways + Dharmasalas) */}
        <svg
          ref={overlaySvgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] h-full w-full overflow-visible"
        >
          <defs>
            <filter id="roadGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id="borderGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <polygon
            id="atlas-territory-glow"
            fill="none"
            stroke="#e8bd6b"
            strokeWidth="6"
            strokeOpacity="0.32"
            filter="url(#borderGlow)"
          />
          <polygon
            id="atlas-territory-poly"
            fill="#d6ab62"
            fillOpacity="0.14"
            stroke="#f0cf8b"
            strokeWidth="1.8"
            strokeOpacity="0.82"
            strokeDasharray="7 5"
          />
          <g id="atlas-highways-group" />
        </svg>

        {/* Subtle Editorial Peripheral Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_75%_at_45%_50%,transparent_52%,rgba(7,6,5,0.68)_100%)]" />

        {/* TOP FLOATING EDITORIAL HEADER BAR */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-7 sm:py-5">
          {/* Left Title */}
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#d6ab62]/28 bg-[#0f0c08]/85 px-4 py-2 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#e6be72]" />
            <div className="flex items-baseline gap-2.5">
              <h2
                className={`text-[#f6e8cc] ${
                  isKm
                    ? "font-khmer text-[14px] font-medium sm:text-[15.5px]"
                    : "font-display text-[12px] tracking-[0.22em] uppercase sm:text-[13.5px]"
                }`}
              >
                {isKm ? "ផែនទីចក្រភពខ្មែរ" : "IMPERIAL ATLAS"}
              </h2>
              <span className="hidden font-display text-[10.5px] tracking-[0.18em] text-[#d6ab62]/80 sm:inline">
                802 — 1431 CE
              </span>
            </div>
          </div>

          {/* Center Map Controls (Satellite / Royal Roads / Zoom Presets) */}
          <div className="pointer-events-auto hidden items-center gap-1 rounded-full border border-[#d6ab62]/25 bg-[#0f0c08]/88 p-1 backdrop-blur-md md:flex">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.06);
                setBasemapMode((m) => (m === "antique" ? "satellite" : "antique"));
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition-all ${
                basemapMode === "satellite"
                  ? "bg-[#2e2111] text-[#fff1d4]"
                  : "text-[#cbb89a]/85 hover:text-[#fff1d4]"
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-wider uppercase"}>
                {basemapMode === "satellite"
                  ? isKm
                    ? "ផ្កាយរណប"
                    : "Satellite"
                  : isKm
                  ? "ផែនទីបុរាណ"
                  : "Relief Atlas"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleHighways}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition-all ${
                showHighways
                  ? "border border-[#ffae42]/55 bg-[#36220e] text-[#ffebc2]"
                  : "border border-transparent text-[#cbb89a]/60 hover:text-[#fff1d4]"
              }`}
            >
              <Route className={`h-3.5 w-3.5 shrink-0 ${showHighways ? "text-[#ffbe5c]" : "text-[#e6be72]/60"}`} />
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-wider uppercase"}>
                {isKm ? "ផ្លូវរាជ្យ" : "Roads"}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  showHighways ? "bg-[#ffbe5c] shadow-[0_0_8px_#ffbe5c]" : "bg-[#8d795b]/40"
                }`}
              />
            </button>

            <span className="h-4 w-[1px] bg-[#d6ab62]/20" />

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.12);
                flyToGreaterAngkor();
              }}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] text-[#e6d1ab] transition-colors hover:bg-[#241a0e] hover:text-white"
            >
              <Crosshair className="h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-wider uppercase"}>
                {isKm ? "អង្គរ" : "Angkor"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.0);
                flyToEmpireOverview();
              }}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] text-[#e6d1ab] transition-colors hover:bg-[#241a0e] hover:text-white"
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-wider uppercase"}>
                {isKm ? "ចក្រភព" : "Empire"}
              </span>
            </button>
          </div>

          {/* Right Language & Close */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.1);
                onToggleLang();
              }}
              className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/30 bg-[#0f0c08]/85 px-2.5 py-1.5 text-[10.5px] backdrop-blur-md transition-colors hover:border-[#f0c97a]"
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
              aria-label="Close Imperial Atlas"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/85 text-[#f4e2be] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* FLOATING ROYAL HIGHWAYS ROUTE SELECTOR (Visible on Desktop when Roads ON & active in era) */}
        {showHighways && era.activeHighwayIds.length > 0 && (
          <div className="pointer-events-auto absolute left-20 top-[76px] z-20 hidden flex-wrap items-center gap-1.5 md:flex">
            {ATLAS_HIGHWAYS.filter((hw) => era.activeHighwayIds.includes(hw.id)).map((hw) => {
              const active = focusedHighwayId === hw.id;
              return (
                <button
                  key={hw.id}
                  type="button"
                  onClick={() => {
                    khmerAudio.playHoverChime(1.14);
                    flyToHighway(active ? null : hw.id);
                  }}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] backdrop-blur-md transition-all ${
                    active
                      ? "border-[#ffbe5c] bg-[#36220e]/95 text-[#fff2d4] shadow-[0_0_16px_rgba(255,174,66,0.3)]"
                      : "border-[#ffbe5c]/30 bg-[#120d08]/85 text-[#e6cfb0] hover:border-[#ffbe5c]/70 hover:text-white"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ffbe5c]" />
                  <span className={isKm ? "font-khmer" : ""}>
                    {hw.name[lang].split(" (")[0]} · {hw.lengthKm} {isKm ? "គ.ម" : "km"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* MOBILE FLOATING QUICK MAP CONTROLS + ERA SCRUBBER */}
        <div className="pointer-events-auto absolute inset-x-3 top-[64px] z-20 flex flex-col gap-2 md:hidden">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBasemapMode((m) => (m === "antique" ? "satellite" : "antique"))}
              className="rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 px-3 py-1 text-[10.5px] text-[#f2dfbc] backdrop-blur-md"
            >
              <span className={isKm ? "font-khmer" : "font-display uppercase"}>
                {basemapMode === "satellite" ? (isKm ? "ផ្កាយរណប" : "Satellite") : isKm ? "ផែនទី" : "Atlas"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleToggleHighways}
              className={`rounded-full border px-3 py-1 text-[10.5px] backdrop-blur-md ${
                showHighways
                  ? "border-[#ffbe5c]/70 bg-[#36220e]/90 text-[#fff0cf]"
                  : "border-[#d6ab62]/25 bg-[#0f0c08]/88 text-[#bfa886]/70"
              }`}
            >
              <span className={isKm ? "font-khmer" : "font-display uppercase"}>
                {isKm ? "ផ្លូវរាជ្យ" : "Roads"}
              </span>
            </button>
            <button
              type="button"
              onClick={flyToGreaterAngkor}
              className="rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 px-3 py-1 text-[10.5px] text-[#f2dfbc] backdrop-blur-md"
            >
              <span className={isKm ? "font-khmer" : "font-display uppercase"}>
                {isKm ? "ពង្រីកអង្គរ" : "Angkor"}
              </span>
            </button>
            <button
              type="button"
              onClick={flyToEmpireOverview}
              className="rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 px-3 py-1 text-[10.5px] text-[#f2dfbc] backdrop-blur-md"
            >
              <span className={isKm ? "font-khmer" : "font-display uppercase"}>
                {isKm ? "ចក្រភព" : "Empire"}
              </span>
            </button>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-[#d6ab62]/25 bg-[#0f0c08]/85 p-1 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {ATLAS_ERAS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setEraIndex(idx);
                }}
                className={`shrink-0 rounded-full px-2.5 py-0.5 font-display text-[10.5px] tabular-nums transition-colors ${
                  idx === eraIndex
                    ? "bg-[#2e2111] text-[#fff1d4]"
                    : "text-[#bfa886]/75"
                }`}
              >
                {item.year}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT EDITORIAL DOSSIER DRAWER — FULL-BLEED CRISP 2K ARCHIVAL PHOTOGRAPHY */}
        <aside
          className={`pointer-events-auto absolute bottom-0 right-0 z-20 flex max-h-[58dvh] w-full flex-col border-t border-[#d6ab62]/25 bg-[#0c0a07]/95 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:bottom-5 md:right-5 md:top-[78px] md:max-h-none md:w-[390px] md:rounded-2xl md:border lg:w-[420px] ${
            drawerOpen
              ? "translate-y-0 md:translate-x-0"
              : "translate-y-[calc(100%-52px)] md:translate-x-[calc(100%+24px)] md:translate-y-0"
          }`}
        >
          {/* Desktop Collapse Tab */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? "Collapse panel" : "Open temple details"}
            className="hidden h-10 w-7 items-center justify-center rounded-l-lg border border-r-0 border-[#d6ab62]/30 bg-[#0f0c08]/90 text-[#e6be72] md:absolute md:-left-7 md:top-10 md:flex"
          >
            {drawerOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          {/* Mobile Drawer Handle Bar */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="flex shrink-0 items-center justify-between border-b border-[#d6ab62]/15 px-4 py-3 md:hidden"
          >
            <span className={`text-[#f6e8cc] ${isKm ? "font-khmer text-[13.5px]" : "font-display text-[13px]"}`}>
              {selectedSite.name[lang]}
            </span>
            <span className="text-[11px] text-[#d6ab62]">
              {drawerOpen ? (isKm ? "បិទចុះ ↓" : "Hide ↓") : isKm ? "មើលព័ត៌មាន ↑" : "Details ↑"}
            </span>
          </button>

          <div className="museum-scroll flex-1 touch-auto overflow-y-auto">
            {/* Full-Bleed Ultra-Crisp Real Temple Photograph */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#120e09]">
              <img
                key={selectedSite.id}
                src={selectedSite.photo}
                alt={selectedSite.name[lang]}
                className="h-full w-full object-cover transition-opacity duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0a07] via-[#0c0a07]/15 to-transparent" />
              <div className="absolute left-4 top-3.5 flex items-center gap-2">
                {selectedSite.unesco && (
                  <span className="rounded-full bg-[#0d0a07]/80 px-2.5 py-0.5 font-display text-[9px] tracking-[0.2em] text-[#e8c67d] backdrop-blur-md">
                    UNESCO WORLD HERITAGE
                  </span>
                )}
              </div>
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                <span className="font-display text-[10px] tracking-[0.18em] text-[#e6d2ad]/85">
                  {selectedSite.coordsDisplay}
                </span>
              </div>
            </div>

            {/* Editorial Copy */}
            <div className="p-5 sm:p-6">
              <p
                className={`text-[#d6ab62] ${
                  isKm ? "font-khmer text-[11.5px]" : "font-display text-[10px] tracking-[0.24em] uppercase"
                }`}
              >
                {selectedSite.region[lang]} · {selectedSite.yearLabel[lang]}
              </p>

              <h3
                className={`mt-1.5 text-[#faf0dc] ${
                  isKm
                    ? "font-khmer text-[22px] font-medium leading-snug"
                    : "font-display text-[23px] tracking-[0.06em]"
                }`}
              >
                {selectedSite.name[lang]}
              </h3>

              <p
                className={`mt-1 text-[#bfa886] ${
                  isKm ? "font-khmer text-[12.5px]" : "font-editorial text-[16px] italic"
                }`}
              >
                {selectedSite.king[lang]}
              </p>

              <div className="my-4 h-[1px] w-full bg-gradient-to-r from-[#d6ab62]/35 via-[#d6ab62]/15 to-transparent" />

              <p
                className={`text-[#dfd0b4]/92 ${
                  isKm
                    ? "font-khmer text-[13.5px] leading-[1.9]"
                    : "font-editorial text-[17.5px] leading-[1.6]"
                }`}
              >
                {selectedSite.summary[lang]}
              </p>

              <p
                className={`mt-3.5 border-l-2 border-[#d6ab62]/55 pl-3.5 text-[#ccb998]/85 ${
                  isKm
                    ? "font-khmer text-[12.5px] leading-[1.8]"
                    : "text-[12.5px] leading-relaxed"
                }`}
              >
                {selectedSite.fact[lang]}
              </p>

              {selectedSite.linkedMonumentId && (
                <button
                  type="button"
                  onClick={() => {
                    khmerAudio.playMandalaPortal();
                    onClose();
                    onOpen3DMonument(selectedSite.linkedMonumentId!);
                  }}
                  className={`mt-5 flex w-full items-center justify-center gap-2 border border-[#e6be72]/70 bg-[#251b0e] px-4 py-2.5 text-[#fff2d4] transition-colors hover:bg-[#352613] ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10.5px] tracking-[0.22em] uppercase"
                  }`}
                >
                  <Box className="h-4 w-4 text-[#f0c97a]" />
                  <span>
                    {isKm
                      ? "ទស្សនាការសាងសង់ 3D នៃប្រាសាទនេះ"
                      : "Open 3D Construction Documentary"}
                  </span>
                </button>
              )}

              {/* Crisp Visual Thumbnail Strip for All 12 Landmarks */}
              <div className="mt-6 border-t border-[#d6ab62]/15 pt-4">
                <p
                  className={`mb-2.5 text-[#bfa886]/80 ${
                    isKm ? "font-khmer text-[11px]" : "font-display text-[9.5px] tracking-[0.22em] uppercase"
                  }`}
                >
                  {isKm ? "ប្រាសាទ និងមជ្ឈមណ្ឌលទាំង ១២ នៃចក្រភព" : "12 Imperial Sanctuaries"}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {ATLAS_SITES.map((s) => {
                    const active = s.id === selectedSite.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          khmerAudio.playHoverChime(1.08);
                          setSelectedSiteId(s.id);
                          flyToSite(s);
                        }}
                        className={`group relative aspect-[16/11] overflow-hidden rounded-lg border text-left transition-all ${
                          active
                            ? "border-[#f2cd82] ring-1 ring-[#f2cd82]/50"
                            : "border-[#d6ab62]/18 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={s.photo}
                          alt={s.name[lang]}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                        <span
                          className={`absolute bottom-1 left-1.5 right-1.5 truncate text-[10px] text-[#f5e7cc] ${
                            isKm ? "font-khmer" : "font-display text-[8.5px] tracking-wider"
                          }`}
                        >
                          {s.name[lang].split(" (")[0].split(" ·")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* BOTTOM-LEFT MINIMAL CHRONICLE TIMELINE SCRUBBER (Desktop & Tablet) */}
        <div className="pointer-events-auto absolute bottom-5 left-5 z-20 hidden w-[min(640px,calc(100vw-465px))] rounded-2xl border border-[#d6ab62]/25 bg-[#0d0a07]/90 px-4 py-3.5 backdrop-blur-xl md:block">
          <div className="flex items-baseline justify-between gap-3 pb-2.5">
            <div className="min-w-0">
              <span
                className={`text-[#f2cd82] ${
                  isKm ? "font-khmer text-[13px] font-medium" : "font-display text-[12px] tracking-[0.16em]"
                }`}
              >
                {era.yearLabel[lang]} · {era.eraTitle[lang]}
              </span>
              <span
                className={`ml-2.5 text-[#cbb89a]/80 ${
                  isKm ? "font-khmer text-[12px]" : "text-[11.5px]"
                }`}
              >
                {era.king[lang]}
              </span>
            </div>
            <span className="shrink-0 font-display text-[10px] tracking-[0.16em] text-[#bfa886]/75">
              {era.hospitalsCount > 0
                ? isKm
                  ? `មន្ទីរពេទ្យ ${era.hospitalsCount} · ធម្មសាលា ${era.restHousesCount}`
                  : `${era.hospitalsCount} Hospitals · ${era.restHousesCount} Rest Houses`
                : isKm
                ? `ធម្មសាលា ${era.restHousesCount}`
                : `${era.restHousesCount} Rest Houses`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.06);
                setIsPlaying((p) => !p);
              }}
              aria-label={isPlaying ? "Pause era timeline" : "Play era timeline"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/45 bg-[#1c150c] text-[#f5e3be] transition-colors hover:border-[#f2cd82]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
            </button>

            <div className="grid flex-1 grid-cols-6 gap-1">
              {ATLAS_ERAS.map((item, idx) => {
                const active = idx === eraIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      khmerAudio.playHoverChime(0.95 + idx * 0.04);
                      setIsPlaying(false);
                      setEraIndex(idx);
                    }}
                    className={`rounded-lg border px-1.5 py-1 text-center transition-all ${
                      active
                        ? "border-[#e6be72]/80 bg-[#2a1f10] text-[#fff1d4]"
                        : "border-transparent text-[#bfa886]/65 hover:border-[#d6ab62]/25 hover:text-[#eddab8]"
                    }`}
                  >
                    <span className="block font-display text-[12px] font-medium tabular-nums">
                      {item.year}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
