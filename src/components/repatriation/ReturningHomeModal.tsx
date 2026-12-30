"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  Globe2,
  Map as MapIcon,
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

/** True spherical great-circle interpolation (SLERP) so arcs wrap cleanly around the 3D Globe AND Flat Map */
function buildSphericalArc(
  from: [number, number],
  to: [number, number],
  steps = 72
): [number, number][] {
  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;

  const lon1 = from[0] * toRad;
  const lat1 = from[1] * toRad;
  const lon2 = to[0] * toRad;
  const lat2 = to[1] * toRad;

  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);

  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x: number;
    let y: number;
    let z: number;
    if (sinOmega < 1e-5) {
      x = x1 + (x2 - x1) * t;
      y = y1 + (y2 - y1) * t;
      z = z1 + (z2 - z1) * t;
    } else {
      const a = Math.sin((1 - t) * omega) / sinOmega;
      const b = Math.sin(t * omega) / sinOmega;
      x = a * x1 + b * x2;
      y = a * y1 + b * y2;
      z = a * z1 + b * z2;
    }
    const lat = Math.atan2(z, Math.hypot(x, y)) * toDeg;
    const lng = Math.atan2(y, x) * toDeg;
    // Slight natural east/west arc bias for trans-polar routes so WebGL never hits the ±90° pole singularity
    pts.push([lng, Math.max(-85, Math.min(81.5, lat))]);
  }
  // Smooth any sharp pole-tangent bend in screen projection
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < pts.length - 1; i++) {
      if (Math.abs(pts[i][1]) > 75 && Math.abs(pts[i + 1][0] - pts[i - 1][0]) < 90) {
        pts[i] = [
          (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4,
          (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4,
        ];
      }
    }
  }
  return pts;
}

/**
 * Split a spherical coordinate sequence cleanly at the ±180° International Date Line (antimeridian)
 * into a GeoJSON MultiLineString so neither 3D Globe nor Flat Mercator ever draws a 359° wrap-around glitch!
 */
function splitArcAtAntimeridian(pts: [number, number][]): [number, number][][] {
  const segments: [number, number][][] = [];
  let cur: [number, number][] = [pts[0]];

  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const diff = curr[0] - prev[0];

    if (Math.abs(diff) > 180) {
      // Compute exact latitude where the great circle crosses ±180°
      const wrappedCurrLng = diff > 180 ? curr[0] - 360 : curr[0] + 360;
      const borderLng = diff > 180 ? -180 : 180;
      const frac = (borderLng - prev[0]) / (wrappedCurrLng - prev[0]);
      const crossLat = prev[1] + (curr[1] - prev[1]) * Math.max(0, Math.min(1, frac));

      cur.push([borderLng, crossLat]);
      segments.push(cur);
      cur = [[-borderLng, crossLat], curr];
    } else {
      cur.push(curr);
    }
  }
  if (cur.length >= 2) segments.push(cur);
  return segments;
}

/** Check if a [lng, lat] point is on the camera-facing front hemisphere when in 3D globe mode */
function isPointFrontFacing(
  pt: [number, number],
  centerLng: number,
  centerLat: number,
  isGlobe: boolean
): boolean {
  if (!isGlobe) return true;
  const toRad = Math.PI / 180;
  const pLon = pt[0] * toRad;
  const pLat = pt[1] * toRad;
  const cLon = centerLng * toRad;
  const cLat = centerLat * toRad;

  const dot =
    Math.sin(pLat) * Math.sin(cLat) +
    Math.cos(pLat) * Math.cos(cLat) * Math.cos(pLon - cLon);
  return dot > 0.02;
}

/** Sample an interpolated [lng, lat] along an arc array for t in [0, 1] using shortest antimeridian-safe angle */
function sampleArc(pts: [number, number][], t: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(pts.length - 1, idx + 1);
  const f = scaled - idx;

  let dLng = pts[next][0] - pts[idx][0];
  if (dLng > 180) dLng -= 360;
  if (dLng < -180) dLng += 360;

  let lng = pts[idx][0] + dLng * f;
  if (lng > 180) lng -= 360;
  if (lng < -180) lng += 360;

  const lat = pts[idx][1] + (pts[next][1] - pts[idx][1]) * f;
  return [lng, lat];
}

// Precompute spherical great-circle paths once for all 6 exhibits (0 per-frame trig!)
const PRECOMPUTED_ARCS: Record<string, [number, number][]> = Object.fromEntries(
  REPATRIATION_EXHIBITS.map((ex) => [
    ex.id,
    buildSphericalArc(ex.abroadCoords, PHNOM_PENH_MUSEUM_COORDS, 84),
  ])
);

function buildArcGeoJSON(activeId: string): {
  bgArcs: GeoJSON.FeatureCollection;
  activeArc: GeoJSON.FeatureCollection;
  tether: GeoJSON.FeatureCollection;
} {
  const bgFeatures: GeoJSON.Feature[] = [];
  const activeFeatures: GeoJSON.Feature[] = [];
  const tetherFeatures: GeoJSON.Feature[] = [];

  for (const ex of REPATRIATION_EXHIBITS) {
    const multiCoords = splitArcAtAntimeridian(PRECOMPUTED_ARCS[ex.id]);
    const feat: GeoJSON.Feature = {
      type: "Feature",
      properties: { id: ex.id },
      geometry: { type: "MultiLineString", coordinates: multiCoords },
    };
    if (ex.id === activeId) {
      activeFeatures.push(feat);
      tetherFeatures.push({
        type: "Feature",
        properties: { id: ex.id },
        geometry: {
          type: "LineString",
          coordinates: [PHNOM_PENH_MUSEUM_COORDS, ex.originCoords],
        },
      });
    } else {
      bgFeatures.push(feat);
    }
  }

  return {
    bgArcs: { type: "FeatureCollection", features: bgFeatures },
    activeArc: { type: "FeatureCollection", features: activeFeatures },
    tether: { type: "FeatureCollection", features: tetherFeatures },
  };
}

export default function ReturningHomeModal({
  open,
  lang,
  onToggleLang,
  onClose,
}: ReturningHomeModalProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const originMarkersRef = useRef<
    { exhibit: RepatriationExhibit; marker: maplibregl.Marker; el: HTMLButtonElement; labelEl: HTMLSpanElement }[]
  >([]);
  const ppMarkerRef = useRef<{ marker: maplibregl.Marker; labelEl: HTMLSpanElement } | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(REPATRIATION_EXHIBITS[0].id);
  const [projectionMode, setProjectionMode] = useState<"globe" | "mercator">("globe");
  const [isTourPlaying, setIsTourPlaying] = useState(true);
  const [flightProgress, setFlightProgress] = useState(0); // 0..1 for active artifact
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isKm = lang === "km";
  const selected: RepatriationExhibit = useMemo(
    () => REPATRIATION_EXHIBITS.find((e) => e.id === selectedId) ?? REPATRIATION_EXHIBITS[0],
    [selectedId]
  );

  // Refs for smooth 60fps animation loop without React render thrashing
  const animStateRef = useRef({
    selected,
    isKm,
    projectionMode,
    isTourPlaying,
    progress: 0,
    manualScrub: false,
    arrivalHold: 0,
    ripplePhase: 0,
    ambientPhase: 0,
  });
  animStateRef.current.selected = selected;
  animStateRef.current.isKm = isKm;
  animStateRef.current.projectionMode = projectionMode;
  animStateRef.current.isTourPlaying = isTourPlaying;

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

  const flyToExhibitArc = useCallback(
    (exhibit: RepatriationExhibit, mode: "globe" | "mercator") => {
      const map = mapRef.current;
      if (!map) return;

      const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
      const arc = PRECOMPUTED_ARCS[exhibit.id];
      const mid = arc[Math.floor(arc.length * 0.45)];

      if (mode === "globe") {
        // Compute a smooth cinematic globe angle framing both origin museum and Cambodia
        const dist = exhibit.distanceKm;
        const targetZoom = dist > 12500 ? 1.55 : 2.15;
        map.flyTo({
          center: [mid[0], Math.max(10, Math.min(48, mid[1] * 0.82))],
          zoom: isDesktop ? targetZoom : Math.max(1.2, targetZoom - 0.35),
          pitch: 14,
          bearing: 0,
          padding: isDesktop
            ? { top: 80, bottom: 130, left: 30, right: drawerOpen ? 460 : 30 }
            : { top: 80, bottom: 280, left: 16, right: 16 },
          duration: 1350,
          essential: true,
        });
      } else {
        const minLng = Math.min(exhibit.abroadCoords[0], PHNOM_PENH_MUSEUM_COORDS[0]);
        const maxLng = Math.max(exhibit.abroadCoords[0], PHNOM_PENH_MUSEUM_COORDS[0]);
        const minLat = Math.min(exhibit.abroadCoords[1], PHNOM_PENH_MUSEUM_COORDS[1]);
        const maxLat = Math.max(exhibit.abroadCoords[1], PHNOM_PENH_MUSEUM_COORDS[1]);
        map.fitBounds(
          [
            [minLng, Math.max(-45, minLat - 8)],
            [maxLng, Math.min(68, maxLat + 14)],
          ],
          {
            padding: isDesktop
              ? { top: 100, bottom: 140, left: 60, right: drawerOpen ? 480 : 60 }
              : { top: 90, bottom: 300, left: 24, right: 24 },
            maxZoom: 3.8,
            duration: 1250,
          }
        );
      }
    },
    [drawerOpen]
  );

  const selectExhibit = useCallback((id: string, restartFlight = true) => {
    setSelectedId(id);
    if (restartFlight) {
      animStateRef.current.progress = 0;
      animStateRef.current.arrivalHold = 0;
      animStateRef.current.manualScrub = false;
      setFlightProgress(0);
    }
  }, []);

  // Initialize MapLibre GL v6 Native 3D Globe & WebGL Arcs
  useEffect(() => {
    if (!open || !mapContainerRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.js");
    maplibregl.setMaxParallelImageRequests(24);

    const initialGeo = buildArcGeoJSON(animStateRef.current.selected.id);

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        projection: { type: animStateRef.current.projectionMode },
        sky: {
          "atmosphere-blend": 0.72,
          "sky-color": "#0d0a07",
          "horizon-color": "#2f2213",
          "sky-horizon-blend": 0.55,
        },
        sources: {
          esriDark: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
              "https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 12,
          },
          esriRelief: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
              "https://services.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 10,
          },
          "repat-bg-arcs": { type: "geojson", data: initialGeo.bgArcs },
          "repat-active-arc": { type: "geojson", data: initialGeo.activeArc },
          "repat-tether": { type: "geojson", data: initialGeo.tether },
        },
        layers: [
          {
            id: "repat-space-bg",
            type: "background",
            paint: { "background-color": "#070605" },
          },
          {
            id: "repat-base",
            type: "raster",
            source: "esriDark",
            paint: {
              "raster-fade-duration": 80,
              "raster-brightness-min": 0.05,
              "raster-brightness-max": 0.8,
              "raster-contrast": 0.28,
              "raster-saturation": -0.35,
            },
          },
          {
            id: "repat-relief",
            type: "raster",
            source: "esriRelief",
            paint: {
              "raster-opacity": 0.22,
              "raster-fade-duration": 80,
              "raster-brightness-max": 0.65,
              "raster-saturation": -0.55,
            },
          },
          // Faint golden routes for all other repatriated collections
          {
            id: "repat-bg-arc-line",
            type: "line",
            source: "repat-bg-arcs",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#d6ab62",
              "line-width": 1.25,
              "line-dasharray": [3, 4],
              "line-opacity": 0.3,
            },
          },
          // Active homecoming route glow + core
          {
            id: "repat-active-glow",
            type: "line",
            source: "repat-active-arc",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#f0be64",
              "line-width": 9,
              "line-blur": 6,
              "line-opacity": 0.32,
            },
          },
          {
            id: "repat-active-core",
            type: "line",
            source: "repat-active-arc",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#f3d189",
              "line-width": 2.4,
              "line-opacity": 0.9,
            },
          },
          // Domestic heritage tether (Phnom Penh -> Original Temple Sanctuary)
          {
            id: "repat-tether-line",
            type: "line",
            source: "repat-tether",
            paint: {
              "line-color": "#fff0c4",
              "line-width": 1.8,
              "line-dasharray": [2.5, 2.5],
              "line-opacity": 0.85,
            },
          },
        ],
      },
      center: [48, 32],
      zoom: 2.0,
      minZoom: 1.15,
      maxZoom: 10,
      pitch: 14,
      renderWorldCopies: false,
      attributionControl: false,
      fadeDuration: 100,
      maxTileCacheSize: 512,
      cancelPendingTileRequestsWhileZooming: true,
    });

    map.on("load", () => {
      // 1. Create interactive clickable markers for every overseas museum origin city
      originMarkersRef.current = REPATRIATION_EXHIBITS.map((exhibit) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "repat-city-pin";
        el.setAttribute("aria-label", exhibit.abroadCity.en);
        el.innerHTML = `
          <span class="repat-city-ring"></span>
          <span class="repat-city-dot"></span>
          <span class="repat-city-label"></span>
        `;
        const labelEl = el.querySelector(".repat-city-label") as HTMLSpanElement;

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          khmerAudio.playHoverChime(1.15);
          selectExhibit(exhibit.id, true);
          setDrawerOpen(true);
        });

        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(exhibit.abroadCoords)
          .addTo(map);

        return { exhibit, marker, el, labelEl };
      });

      // 2. Phnom Penh National Museum Sanctuary Destination Beacon
      const ppEl = document.createElement("button");
      ppEl.type = "button";
      ppEl.className = "repat-pp-pin";
      ppEl.setAttribute("aria-label", "National Museum of Cambodia, Phnom Penh");
      ppEl.innerHTML = `
        <span class="repat-pp-pulse"></span>
        <span class="repat-pp-dot"></span>
        <span class="repat-pp-label"></span>
      `;
      const ppLabelEl = ppEl.querySelector(".repat-pp-label") as HTMLSpanElement;
      ppEl.addEventListener("click", (e) => {
        e.stopPropagation();
        khmerAudio.playHoverChime(1.22);
        map.flyTo({
          center: PHNOM_PENH_MUSEUM_COORDS,
          zoom: 6.2,
          pitch: 24,
          duration: 1200,
        });
      });

      const ppMarker = new maplibregl.Marker({ element: ppEl, anchor: "center" })
        .setLngLat(PHNOM_PENH_MUSEUM_COORDS)
        .addTo(map);
      ppMarkerRef.current = { marker: ppMarker, labelEl: ppLabelEl };

      setMapReady(true);
      flyToExhibitArc(animStateRef.current.selected, animStateRef.current.projectionMode);
    });

    mapRef.current = map;

    return () => {
      originMarkersRef.current.forEach((m) => m.marker.remove());
      originMarkersRef.current = [];
      ppMarkerRef.current?.marker.remove();
      ppMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [open, flyToExhibitArc, selectExhibit]);

  // Sync WebGL GeoJSON layers & marker labels when selected exhibit or language changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const geo = buildArcGeoJSON(selected.id);
    (map.getSource("repat-bg-arcs") as maplibregl.GeoJSONSource | undefined)?.setData(geo.bgArcs);
    (map.getSource("repat-active-arc") as maplibregl.GeoJSONSource | undefined)?.setData(geo.activeArc);
    (map.getSource("repat-tether") as maplibregl.GeoJSONSource | undefined)?.setData(geo.tether);

    // Update interactive marker states & bilingual labels
    originMarkersRef.current.forEach(({ exhibit, el, labelEl }) => {
      const active = exhibit.id === selected.id;
      el.dataset.active = String(active);
      el.style.zIndex = active ? "28" : "14";
      const cityShort = exhibit.abroadCity[isKm ? "km" : "en"].split(" ·")[0].split(" (")[0];
      labelEl.textContent = `${cityShort} · ${exhibit.returnYear}`;
      labelEl.className = `repat-city-label ${isKm ? "font-khmer" : "font-display"}`;
    });

    if (ppMarkerRef.current) {
      ppMarkerRef.current.labelEl.textContent = isKm
        ? "សារមន្ទីរជាតិ · ភ្នំពេញ"
        : "National Museum · Phnom Penh";
      ppMarkerRef.current.labelEl.className = `repat-pp-label ${isKm ? "font-khmer" : "font-display"}`;
    }

    flyToExhibitArc(selected, projectionMode);
  }, [selected, isKm, mapReady, projectionMode, flyToExhibitArc]);

  // Toggle between 3D Globe & Flat World Map projection cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setProjection({ type: projectionMode });
    flyToExhibitArc(selected, projectionMode);
  }, [projectionMode, mapReady, selected, flyToExhibitArc]);

  /**
   * 60fps Hardware-Friendly Homecoming Particle & Golden Comet Flight Animator!
   * Draws glowing comet orb + trailing stardust + ambient sparks on all 6 global routes + Phnom Penh arrival ripple.
   */
  useEffect(() => {
    if (!open || !mapReady) return;
    let rafId = 0;
    let lastTime = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const map = mapRef.current;
      const canvas = fxCanvasRef.current;
      if (map && canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cssW = canvas.clientWidth || 1;
        const cssH = canvas.clientHeight || 1;
        const targetW = Math.round(cssW * dpr);
        const targetH = Math.round(cssH * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cssW, cssH);

          const st = animStateRef.current;
          st.ambientPhase = (st.ambientPhase + dt * 0.16) % 1;
          st.ripplePhase = (st.ripplePhase + dt * 0.58) % 1;

          // Advance active homecoming flight progress smoothly
          if (!st.manualScrub) {
            if (st.progress < 1) {
              st.progress = Math.min(1, st.progress + dt * 0.24);
            } else {
              st.arrivalHold += dt;
              if (st.arrivalHold >= 2.2) {
                st.arrivalHold = 0;
                st.progress = 0;
                if (st.isTourPlaying) {
                  // Auto-advance smoothly to the next returning treasure in the global tour
                  const curIdx = REPATRIATION_EXHIBITS.findIndex((e) => e.id === st.selected.id);
                  const nextEx = REPATRIATION_EXHIBITS[(curIdx + 1) % REPATRIATION_EXHIBITS.length];
                  setSelectedId(nextEx.id);
                }
              }
            }
          }

          // Throttled UI scrubber sync (~15fps for progress bar & live km counter -> zero React lag!)
          if (now - lastUiSync > 66) {
            lastUiSync = now;
            setFlightProgress(st.progress);
          }

          const center = map.getCenter();
          const isGlobe = st.projectionMode === "globe";

          // Hide markers & labels that wrap onto the back hemisphere of the 3D Globe
          for (const rec of originMarkersRef.current) {
            const visibleFront = isPointFrontFacing(rec.exhibit.abroadCoords, center.lng, center.lat, isGlobe);
            rec.el.style.opacity = visibleFront ? "1" : "0";
            rec.el.style.pointerEvents = visibleFront ? "auto" : "none";
          }

          // 1. Ambient traveling golden light sparks along ALL 6 secondary global routes
          REPATRIATION_EXHIBITS.forEach((ex, idx) => {
            if (ex.id === st.selected.id) return;
            const arc = PRECOMPUTED_ARCS[ex.id];
            const tSpark = (st.ambientPhase + idx * 0.17) % 1;
            const pt = sampleArc(arc, tSpark);
            if (!isPointFrontFacing(pt, center.lng, center.lat, isGlobe)) return;
            const scr = map.project(pt);
            const grad = ctx.createRadialGradient(scr.x, scr.y, 0.5, scr.x, scr.y, 7);
            grad.addColorStop(0, "rgba(255, 236, 184, 0.85)");
            grad.addColorStop(1, "rgba(214, 171, 98, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(scr.x, scr.y, 7, 0, Math.PI * 2);
            ctx.fill();
          });

          // 2. Active Homecoming Illuminated Trail + Radiant Golden Comet Orb
          const activeArc = PRECOMPUTED_ARCS[st.selected.id];
          const p = st.progress;
          const trailSpan = 0.22;
          const trailSteps = 26;

          ctx.lineCap = "round";
          for (let i = 0; i < trailSteps; i++) {
            const f0 = i / trailSteps;
            const f1 = (i + 1) / trailSteps;
            const t0 = Math.max(0, p - trailSpan * (1 - f0));
            const t1 = Math.max(0, p - trailSpan * (1 - f1));
            if (t1 <= 0.001) continue;
            const c0 = sampleArc(activeArc, t0);
            const c1 = sampleArc(activeArc, t1);
            // Skip any antimeridian wrap discontinuity on flat Mercator projection
            if (!isGlobe && Math.abs(c1[0] - c0[0]) > 90) continue;
            if (
              !isPointFrontFacing(c0, center.lng, center.lat, isGlobe) ||
              !isPointFrontFacing(c1, center.lng, center.lat, isGlobe)
            ) {
              continue;
            }
            const s0 = map.project(c0);
            const s1 = map.project(c1);
            if (Math.hypot(s1.x - s0.x, s1.y - s0.y) > 120) continue;

            ctx.strokeStyle = `rgba(255, 238, 190, ${(f1 * f1 * 0.92).toFixed(3)})`;
            ctx.lineWidth = 1.6 + f1 * 3.4;
            ctx.beginPath();
            ctx.moveTo(s0.x, s0.y);
            ctx.lineTo(s1.x, s1.y);
            ctx.stroke();
          }

          // Radiant Golden Artifact Orb head
          const headCoord = sampleArc(activeArc, p);
          if (isPointFrontFacing(headCoord, center.lng, center.lat, isGlobe)) {
            const hs = map.project(headCoord);
            const halo = ctx.createRadialGradient(hs.x, hs.y, 1, hs.x, hs.y, 22);
            halo.addColorStop(0, "rgba(255, 250, 230, 1)");
            halo.addColorStop(0.28, "rgba(248, 208, 122, 0.85)");
            halo.addColorStop(0.65, "rgba(218, 160, 68, 0.25)");
            halo.addColorStop(1, "rgba(218, 160, 68, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(hs.x, hs.y, 22, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fffaf0";
            ctx.beginPath();
            ctx.arc(hs.x, hs.y, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }

          // 3. Ceremonial Golden Arrival Ripple at Phnom Penh National Museum
          if (isPointFrontFacing(PHNOM_PENH_MUSEUM_COORDS, center.lng, center.lat, isGlobe)) {
            const ppScr = map.project(PHNOM_PENH_MUSEUM_COORDS);
            const arrivalBoost = p >= 0.92 ? 1.55 : 0.72;

            for (let rIdx = 0; rIdx < 2; rIdx++) {
              const rp = (st.ripplePhase + rIdx * 0.5) % 1;
              const radius = 8 + rp * (p >= 0.92 ? 42 : 26);
              const alpha = (1 - rp) * 0.55 * arrivalBoost;
              ctx.strokeStyle = `rgba(246, 212, 134, ${Math.min(0.9, alpha).toFixed(3)})`;
              ctx.lineWidth = p >= 0.92 ? 1.9 : 1.2;
              ctx.beginPath();
              ctx.arc(ppScr.x, ppScr.y, radius, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, mapReady]);

  if (!open) return null;

  const liveDistanceKm = Math.round(selected.distanceKm * flightProgress);
  const flightStatusLabel =
    flightProgress < 0.08
      ? isKm
        ? "ចាកចេញពីបរទេស"
        : "DEPARTING ABROAD"
      : flightProgress < 0.94
      ? isKm
        ? "កំពុងដង្ហែវិលត្រឡប់"
        : "JOURNEYING HOME"
      : isKm
      ? "ដល់សារមន្ទីរជាតិភ្នំពេញ"
      : "WELCOME HOME · PHNOM PENH";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#070605]"
      role="dialog"
      aria-modal="true"
      aria-label="Returning Home — Repatriated Khmer Treasures Exhibition"
    >
      {/* Pure GPU-friendly styling — NO CSS filter on .maplibregl-canvas & strict position:absolute on markers */}
      <style jsx global>{`
        .repat-city-pin,
        .repat-pp-pin {
          position: absolute !important;
          top: 0;
          left: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 4px;
          outline: none;
        }
        .repat-city-dot {
          width: 9px;
          height: 9px;
          border-radius: 9999px;
          background: #d9ae62;
          border: 1.5px solid #120d08;
          box-shadow: 0 0 12px rgba(217, 174, 98, 0.72);
          transition: transform 0.25s ease, background 0.25s ease;
        }
        .repat-city-pin[data-active="true"] .repat-city-dot {
          width: 12px;
          height: 12px;
          background: #fff1cc;
          box-shadow: 0 0 20px rgba(255, 224, 150, 0.95);
        }
        .repat-city-ring {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          border: 1px solid rgba(242, 205, 130, 0.55);
          opacity: 0.35;
          transition: transform 0.25s ease, opacity 0.25s ease;
        }
        .repat-city-pin:hover .repat-city-ring,
        .repat-city-pin[data-active="true"] .repat-city-ring {
          opacity: 1;
          transform: scale(1.22);
        }
        .repat-city-label {
          position: absolute;
          bottom: calc(100% + 6px);
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          font-size: 10px;
          color: #e8d6b6;
          background: rgba(14, 10, 6, 0.88);
          border: 1px solid rgba(214, 171, 98, 0.38);
          padding: 2px 9px;
          border-radius: 999px;
          pointer-events: none;
          opacity: 0;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.7);
          transition: opacity 0.2s ease, border-color 0.2s ease;
        }
        .repat-city-pin:hover {
          z-index: 40 !important;
        }
        .repat-city-pin:hover .repat-city-label,
        .repat-city-pin[data-active="true"] .repat-city-label {
          opacity: 1;
          color: #fff5db;
          border-color: rgba(245, 209, 134, 0.88);
          background: rgba(34, 24, 11, 0.95);
        }

        .repat-pp-dot {
          width: 12px;
          height: 12px;
          border-radius: 9999px;
          background: #fff5d6;
          border: 2px solid #24180a;
          box-shadow: 0 0 22px rgba(255, 224, 148, 0.95);
        }
        .repat-pp-pulse {
          position: absolute;
          width: 28px;
          height: 28px;
          border-radius: 9999px;
          border: 1.4px solid rgba(246, 212, 134, 0.75);
        }
        .repat-pp-label {
          position: absolute;
          top: calc(100% + 7px);
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          font-size: 10.5px;
          color: #fff4d6;
          background: rgba(24, 17, 9, 0.94);
          border: 1px solid rgba(242, 205, 130, 0.78);
          padding: 3px 10px;
          border-radius: 999px;
          pointer-events: none;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.75);
        }
      `}</style>

      {/* Full-Bleed Interactive 3D Globe / World Provenance Map */}
      <div className="relative h-full w-full overflow-hidden">
        <div ref={mapContainerRef} className="h-full w-full touch-auto" />

        {/* 60fps Lightweight Canvas Particle, Comet Orb & Arrival Ripple Overlay */}
        <canvas
          ref={fxCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] h-full w-full"
        />

        {/* Soft Editorial Vignette */}
        <div className="pointer-events-none absolute inset-0 z-[7] bg-[radial-gradient(ellipse_85%_80%_at_38%_50%,rgba(196,144,68,0.04)_0%,transparent_48%,rgba(7,6,5,0.68)_100%)]" />

        {/* TOP FLOATING HEADER BAR */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-7 sm:py-5">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#d6ab62]/28 bg-[#0f0c08]/88 px-4 py-2 backdrop-blur-md">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e6be72]" />
            <div className="flex items-baseline gap-2.5 whitespace-nowrap">
              <h2
                className={`text-[#f6e8cc] ${
                  isKm
                    ? "font-khmer text-[13.5px] font-medium sm:text-[15px]"
                    : "font-display text-[11.5px] tracking-[0.2em] uppercase sm:text-[13px]"
                }`}
              >
                {isKm ? "រតនសម្បត្តិវិលត្រឡប់មកមាតុភូមិ" : "RETURNING HOME"}
              </h2>
              <span className="hidden font-display text-[10px] tracking-[0.16em] text-[#d6ab62]/80 lg:inline">
                2,200+ ARTIFACTS · 1996–2026
              </span>
            </div>
          </div>

          {/* Center Projection Switcher (3D Globe ↔ Flat World Map) */}
          <div className="pointer-events-auto hidden shrink-0 items-center gap-1 rounded-full border border-[#d6ab62]/25 bg-[#0f0c08]/88 p-1 backdrop-blur-md md:flex">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.1);
                setProjectionMode("globe");
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition-all ${
                projectionMode === "globe"
                  ? "bg-[#2e2111] text-[#fff1d4]"
                  : "text-[#cbb89a]/75 hover:text-[#fff1d4]"
              }`}
            >
              <Globe2 className="h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"}>
                {isKm ? "ផែនដី 3D" : "3D Globe"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.04);
                setProjectionMode("mercator");
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition-all ${
                projectionMode === "mercator"
                  ? "bg-[#2e2111] text-[#fff1d4]"
                  : "text-[#cbb89a]/75 hover:text-[#fff1d4]"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5 shrink-0 text-[#e6be72]" />
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.15em] uppercase"}>
                {isKm ? "ផែនទីពិភពលោក" : "World Map"}
              </span>
            </button>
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

        {/* BOTTOM-LEFT INTERACTIVE HOMECOMING FLIGHT CONSOLE & TOUR PLAYER (Desktop) */}
        <div className="pointer-events-auto absolute bottom-5 left-5 z-20 hidden w-[min(470px,calc(100vw-520px))] flex-col gap-3 rounded-2xl border border-[#d6ab62]/26 bg-[#0d0a07]/92 px-5 py-4 backdrop-blur-xl md:flex">
          {/* Live Telemetry Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  flightProgress >= 0.94
                    ? "bg-[#fff2c6] shadow-[0_0_10px_#ffdf8a]"
                    : "bg-[#e8bd6b] animate-pulse"
                }`}
              />
              <span
                className={`truncate text-[#f0cf8b] ${
                  isKm ? "font-khmer text-[12px]" : "font-display text-[10px] tracking-[0.2em]"
                }`}
              >
                {flightStatusLabel}
              </span>
            </div>
            <span className="shrink-0 font-display text-[11px] tabular-nums tracking-[0.12em] text-[#f6e8cc]">
              {liveDistanceKm.toLocaleString()} / {selected.distanceKm.toLocaleString()}{" "}
              <span className="text-[#bfa886]">{isKm ? "គ.ម" : "KM"}</span>
            </span>
          </div>

          {/* Interactive Flight Progress Scrubber */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.08);
                setIsTourPlaying((p) => {
                  const next = !p;
                  if (next) animStateRef.current.manualScrub = false;
                  return next;
                });
              }}
              aria-label={isTourPlaying ? "Pause homecoming tour" : "Play homecoming tour"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/50 bg-[#21180d] text-[#fff2d4] transition-colors hover:border-[#f2cd82]"
            >
              {isTourPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[1px]" />
              )}
            </button>

            <div className="flex flex-1 flex-col gap-1">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(flightProgress * 100)}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  animStateRef.current.manualScrub = true;
                  animStateRef.current.progress = val;
                  setIsTourPlaying(false);
                  setFlightProgress(val);
                }}
                aria-label="Scrub artifact homecoming flight progress"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#2c2114] accent-[#f0c97a] outline-none focus:outline-none"
              />
              <div className="flex items-center justify-between text-[10px] text-[#bfa886]/80">
                <span className={isKm ? "font-khmer" : ""}>
                  {selected.abroadCity[lang].split(" ·")[0].split(" (")[0]}
                </span>
                <span className={isKm ? "font-khmer" : ""}>
                  {isKm ? "សារមន្ទីរជាតិ · ភ្នំពេញ" : "Phnom Penh"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.16);
                animStateRef.current.manualScrub = false;
                animStateRef.current.progress = 0;
                animStateRef.current.arrivalHold = 0;
                setFlightProgress(0);
              }}
              title={isKm ? "លេងដំណើរវិលត្រឡប់ឡើងវិញ" : "Replay flight"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/30 bg-[#15100a] text-[#d6ab62] transition-colors hover:border-[#f0c97a] hover:text-[#fff1d4]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Quick 6-Artifact Route Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#d6ab62]/15 pt-2.5">
            {REPATRIATION_EXHIBITS.map((ex, idx) => {
              const active = ex.id === selected.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    khmerAudio.playHoverChime(1.06 + idx * 0.03);
                    selectExhibit(ex.id, true);
                  }}
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] transition-all ${
                    active
                      ? "border-[#f0c97a] bg-[#2c1f10] text-[#fff2d4]"
                      : "border-[#d6ab62]/20 bg-[#140f0a] text-[#bfa886]/80 hover:border-[#d6ab62]/55 hover:text-[#f5e7ce]"
                  }`}
                >
                  <span className={isKm ? "font-khmer" : "font-display tracking-wider"}>
                    {ex.abroadCity[lang].split(" ·")[0].split(" (")[0]} · {ex.returnYear}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT CURATORIAL EXHIBITION DRAWER — CRISP REAL MUSEUM PHOTOGRAPHY + PROVENANCE */}
        <aside
          className={`pointer-events-auto absolute bottom-0 right-0 z-20 flex max-h-[64dvh] w-full flex-col border-t border-[#d6ab62]/25 bg-[#0c0a07]/96 backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:bottom-5 md:right-5 md:top-[76px] md:max-h-none md:w-[430px] md:rounded-2xl md:border lg:w-[460px] ${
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
            {/* Museum Spotlight Photography Stage */}
            <div className="group relative flex h-[280px] w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_75%_85%_at_50%_45%,#221c15_0%,#0c0a07_88%)] sm:h-[315px]">
              <img
                key={selected.id}
                src={selected.photo}
                alt={selected.title[lang]}
                className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.02] ${
                  selected.photoFit === "contain" ? "object-contain p-3" : "object-cover"
                }`}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0c0a07] to-transparent" />

              <span className="absolute left-3.5 top-3.5 rounded-full border border-[#d6ab62]/30 bg-[#0d0a07]/80 px-2.5 py-0.5 font-display text-[9.5px] tracking-[0.2em] text-[#e6c47c] backdrop-blur-md">
                {selected.catalogNo}
              </span>

              <button
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.16);
                  setLightboxOpen(true);
                }}
                aria-label="Inspect full-resolution photograph"
                className="absolute right-3.5 top-3.5 rounded-full border border-[#d6ab62]/35 bg-[#0d0a07]/80 px-3 py-1 text-[10px] text-[#f3e2c2] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#241b10]"
              >
                <span className={isKm ? "font-khmer" : "font-display tracking-[0.18em] uppercase"}>
                  {isKm ? "ពង្រីកមើល" : "Inspect"}
                </span>
              </button>

              <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-[10.5px]">
                <span className="rounded-full border border-[#d6ab62]/45 bg-[#17110a]/90 px-3 py-0.5 text-[#f2d89f] backdrop-blur-sm">
                  <span className={isKm ? "font-khmer" : "font-display tracking-[0.14em]"}>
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
                className={`mt-3.5 border-l-2 border-[#d6ab62]/55 pl-3.5 text-[#d7c4a3]/90 ${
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
                              ? "border-[#f2cd82] bg-[#f2cd82] shadow-[0_0_10px_rgba(242,205,130,0.7)]"
                              : "border-[#d6ab62]/70 bg-[#14100b]"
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
                          selectExhibit(ex.id, true);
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
                        <span className="absolute right-1.5 top-1 rounded bg-[#140f09]/85 px-1.5 py-0.5 font-display text-[8.5px] text-[#ebd098]">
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
