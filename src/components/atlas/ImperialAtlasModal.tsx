"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  X,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  Compass,
  Landmark,
} from "lucide-react";
import {
  ATLAS_ERAS,
  ATLAS_HIGHWAYS,
  ATLAS_REGION_LABELS,
  ATLAS_SITES,
  AtlasEra,
  AtlasRegionLabel,
  AtlasSite,
} from "@/data/empireAtlasData";
import {
  IMPERIAL_RIVER_SEGMENTS,
  TONLE_SAP_LAKE_RING,
} from "@/data/empireAtlasGeo";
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

type LabelPlacement = "top" | "bottom" | "left" | "right";

interface SiteMarkerRecord {
  site: AtlasSite;
  marker: maplibregl.Marker;
  el: HTMLButtonElement;
  labelEl: HTMLSpanElement;
}

interface RegionMarkerRecord {
  region: AtlasRegionLabel;
  marker: maplibregl.Marker;
  el: HTMLDivElement;
  titleEl: HTMLSpanElement;
  subEl: HTMLSpanElement;
}

/** Smooth open polyline for Ancient Royal Highways (precomputed once per state change, never per frame) */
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

function buildEraTerritoryFeature(ring: [number, number][]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [ring],
        },
      },
    ],
  };
}

function buildHighwaysGeoJSON(
  era: AtlasEra,
  showHighways: boolean,
  focusedHighwayId: string | null
): { roads: GeoJSON.FeatureCollection; stations: GeoJSON.FeatureCollection } {
  if (!showHighways) {
    return {
      roads: { type: "FeatureCollection", features: [] },
      stations: { type: "FeatureCollection", features: [] },
    };
  }
  const activeSet = new Set(era.activeHighwayIds);
  const visible = ATLAS_HIGHWAYS.filter((hw) => activeSet.has(hw.id));

  const roadFeatures: GeoJSON.Feature[] = [];
  const stationFeatures: GeoJSON.Feature[] = [];

  for (const hw of visible) {
    const isFocused = focusedHighwayId === hw.id;
    const isDimmed = focusedHighwayId !== null && !isFocused;
    const smoothCoords = smoothLine(hw.coordinates, 2);

    roadFeatures.push({
      type: "Feature",
      properties: {
        id: hw.id,
        kind: hw.kind,
        focused: isFocused ? 1 : 0,
        dimmed: isDimmed ? 1 : 0,
      },
      geometry: {
        type: "LineString",
        coordinates: smoothCoords,
      },
    });

    for (const st of hw.stations) {
      stationFeatures.push({
        type: "Feature",
        properties: {
          highwayId: hw.id,
          kind: hw.kind,
          focused: isFocused ? 1 : 0,
          dimmed: isDimmed ? 1 : 0,
        },
        geometry: {
          type: "Point",
          coordinates: st.coords,
        },
      });
    }
  }

  return {
    roads: { type: "FeatureCollection", features: roadFeatures },
    stations: { type: "FeatureCollection", features: stationFeatures },
  };
}

const STATIC_RIVERS_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: IMPERIAL_RIVER_SEGMENTS.map((seg) => ({
    type: "Feature",
    properties: { name: seg.name, tier: seg.tier },
    geometry: {
      type: "LineString",
      coordinates: seg.coordinates,
    },
  })),
};

const STATIC_TONLE_SAP_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Tonle Sap" },
      geometry: {
        type: "Polygon",
        coordinates: [TONLE_SAP_LAKE_RING],
      },
    },
  ],
};

function computeLabelBox(
  px: number,
  py: number,
  w: number,
  h: number,
  placement: LabelPlacement
): { x1: number; y1: number; x2: number; y2: number } {
  const gap = 12;
  if (placement === "top") {
    return { x1: px - w / 2, y1: py - gap - h, x2: px + w / 2, y2: py - gap };
  }
  if (placement === "bottom") {
    return { x1: px - w / 2, y1: py + gap, x2: px + w / 2, y2: py + gap + h };
  }
  if (placement === "left") {
    return { x1: px - gap - w, y1: py - h / 2, x2: px - gap, y2: py + h / 2 };
  }
  return { x1: px + gap, y1: py - h / 2, x2: px + gap + w, y2: py + h / 2 };
}

function boxesOverlap(
  a: { x1: number; y1: number; x2: number; y2: number },
  b: { x1: number; y1: number; x2: number; y2: number },
  pad = 5
): boolean {
  return !(
    a.x2 + pad < b.x1 ||
    a.x1 - pad > b.x2 ||
    a.y2 + pad < b.y1 ||
    a.y1 - pad > b.y2
  );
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
  const siteMarkersRef = useRef<SiteMarkerRecord[]>([]);
  const regionMarkersRef = useRef<RegionMarkerRecord[]>([]);
  const highwayCalloutMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [eraIndex, setEraIndex] = useState(4); // 1181 CE Peak Empire
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>("angkor-wat");
  const [basemapMode, setBasemapMode] = useState<"antique" | "satellite">("antique");
  const [showHighways, setShowHighways] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [focusedHighwayId, setFocusedHighwayId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [directoryTab, setDirectoryTab] = useState<"sanctuaries" | "outposts">("sanctuaries");

  const isKm = lang === "km";
  const era = ATLAS_ERAS[eraIndex];
  const selectedSite = useMemo(
    () => ATLAS_SITES.find((s) => s.id === selectedSiteId) ?? ATLAS_SITES[0],
    [selectedSiteId]
  );

  const primarySanctuaries = useMemo(
    () => ATLAS_SITES.filter((s) => !s.isOutpost),
    []
  );
  const frontierOutposts = useMemo(
    () => ATLAS_SITES.filter((s) => s.isOutpost),
    []
  );

  // Sync latest UI state into a ref so MapLibre event listeners never go stale or trigger React re-renders
  const stateRef = useRef({
    era,
    selectedSiteId,
    lang,
    isKm,
    basemapMode,
    showHighways,
    showRivers,
    focusedHighwayId,
  });
  stateRef.current = {
    era,
    selectedSiteId,
    lang,
    isKm,
    basemapMode,
    showHighways,
    showRivers,
    focusedHighwayId,
  };

  /**
   * 2D Screen-Space Label Collision Solver (runs ONLY on zoomend/moveend/state change — 0ms cost during zoom!).
   * Guarantees ZERO overlapping black pills at every zoom level from regional overview to Angkor Wat moat.
   */
  const layoutMarkersAndLabels = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const { era: curEra, selectedSiteId: curSel, lang: curLang, isKm: curIsKm } = stateRef.current;
    const zoom = map.getZoom();
    const activeSiteSet = new Set(curEra.activeSiteIds);
    const activeRegionSet = new Set(curEra.activeRegionIds);
    const zoomedIntoAngkor = zoom >= 9.2;

    // 1. Update Historical Region Watermark Labels (fade out cleanly when zoomed in close)
    const showRegions = zoom < 8.4;
    regionMarkersRef.current.forEach(({ region, el, titleEl, subEl }) => {
      const isVisible = showRegions && activeRegionSet.has(region.id);
      el.style.display = isVisible ? "flex" : "none";
      if (isVisible) {
        titleEl.textContent = region.name[curLang];
        titleEl.className = `atlas-region-title ${curIsKm ? "font-khmer" : "font-display"}`;
        subEl.textContent = region.subtitle[curLang];
        subEl.className = `atlas-region-sub ${curIsKm ? "font-khmer" : "font-editorial"}`;
        // Smooth opacity fade between zoom 7.0 and 8.4
        const fade = zoom <= 7.0 ? 1 : Math.max(0, 1 - (zoom - 7.0) / 1.4);
        el.style.opacity = fade.toFixed(2);
      }
    });

    // 2. Prepare Site Markers and sort by priority so highest-importance sites claim label space first
    const candidates: {
      rec: SiteMarkerRecord;
      isSelected: boolean;
      isActive: boolean;
      px: number;
      py: number;
      priority: number;
      labelText: string;
    }[] = [];

    const containerRect = map.getContainer();
    const viewW = containerRect.clientWidth || 1200;
    const viewH = containerRect.clientHeight || 800;

    for (const rec of siteMarkersRef.current) {
      const { site, el, labelEl } = rec;
      const isSelected = site.id === curSel;
      const isActive = activeSiteSet.has(site.id);

      // Hide secondary Greater Angkor cluster pins at regional zoom so Siem Reap stays super clean
      const isHiddenInCluster =
        !zoomedIntoAngkor &&
        site.isGreaterAngkor &&
        site.id !== "angkor-wat" &&
        !isSelected;

      // Hide inactive outer frontier outposts completely in eras before they existed
      const isHiddenOutpost = Boolean(site.isOutpost) && !isActive && !isSelected;

      if (isHiddenInCluster || isHiddenOutpost) {
        el.style.display = "none";
        continue;
      }

      el.style.display = "flex";
      el.style.opacity = isActive || isSelected ? "1" : "0.35";
      el.dataset.selected = String(isSelected);
      el.dataset.capital = String(site.category === "capital");
      el.dataset.outpost = String(Boolean(site.isOutpost));
      el.style.zIndex = isSelected ? "30" : site.category === "capital" ? "20" : "12";

      let labelText: string;
      if (!zoomedIntoAngkor && site.id === "angkor-wat" && !isSelected) {
        labelText = curIsKm ? "អង្គរ · ៥ ប្រាសាទ" : "Angkor · 5 Sites";
      } else {
        labelText = site.name[curLang].split(" (")[0].split(" ·")[0];
      }
      labelEl.textContent = labelText;
      labelEl.className = `atlas-pin-label ${curIsKm ? "font-khmer" : "font-display"}`;

      const projected = map.project(site.coords);
      const priority = isSelected
        ? 1000
        : (site.labelPriority ?? 50) + (isActive ? 20 : -40);

      candidates.push({
        rec,
        isSelected,
        isActive,
        px: projected.x,
        py: projected.y,
        priority,
        labelText,
      });
    }

    candidates.sort((a, b) => b.priority - a.priority);

    const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
    // Reserve pin dot circles so labels don't sit directly on top of another site's dot!
    const dotBoxes = candidates.map((c) => ({
      x1: c.px - 7,
      y1: c.py - 7,
      x2: c.px + 7,
      y2: c.py + 7,
    }));

    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const { el, labelEl, site } = c.rec;

      // Off-screen markers don't need collision work
      if (c.px < -80 || c.px > viewW + 80 || c.py < -60 || c.py > viewH + 60) {
        labelEl.dataset.hidden = "true";
        continue;
      }

      // Estimate pill dimensions cleanly without forcing per-element reflow
      const charW = curIsKm ? 6.6 : 6.9;
      const estW = Math.min(185, Math.max(66, Math.round(c.labelText.length * charW + 22)));
      const estH = c.isSelected ? 26 : 22;

      const pref = site.labelPlacement ?? "top";
      const order: LabelPlacement[] = [
        pref,
        ...(["top", "bottom", "right", "left"] as LabelPlacement[]).filter((p) => p !== pref),
      ];

      let chosen: LabelPlacement | null = null;
      for (const dir of order) {
        const box = computeLabelBox(c.px, c.py, estW, estH, dir);
        const collidesLabel = placedBoxes.some((pb) => boxesOverlap(box, pb, 5));
        const collidesOtherDot = dotBoxes.some((db, idx) => idx !== i && boxesOverlap(box, db, 3));
        if (!collidesLabel && !collidesOtherDot) {
          chosen = dir;
          placedBoxes.push(box);
          break;
        }
      }

      if (chosen) {
        el.dataset.placement = chosen;
        labelEl.dataset.hidden = "false";
      } else if (c.isSelected) {
        el.dataset.placement = pref;
        labelEl.dataset.hidden = "false";
        placedBoxes.push(computeLabelBox(c.px, c.py, estW, estH, pref));
      } else {
        // Gracefully tuck away overlapping label until hover or zoom-in
        el.dataset.placement = pref;
        labelEl.dataset.hidden = "true";
      }
    }
  }, []);

  /** Sync all WebGL GeoJSON vector sources (only runs when era/roads/focus changes — 0fps overhead during zoom!) */
  const syncGeoJSONSources = useCallback(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const { era: curEra, showHighways: curShowHw, focusedHighwayId: curFocused, lang: curLang, isKm: curIsKm } =
      stateRef.current;

    const coreSrc = map.getSource("empire-core") as maplibregl.GeoJSONSource | undefined;
    const mandalaSrc = map.getSource("empire-mandala") as maplibregl.GeoJSONSource | undefined;
    const roadsSrc = map.getSource("royal-highways") as maplibregl.GeoJSONSource | undefined;
    const stationsSrc = map.getSource("highway-stations") as maplibregl.GeoJSONSource | undefined;

    if (coreSrc) {
      coreSrc.setData(buildEraTerritoryFeature(curEra.territoryRing));
    }
    if (mandalaSrc) {
      mandalaSrc.setData(buildEraTerritoryFeature(curEra.mandalaRing));
    }
    if (roadsSrc && stationsSrc) {
      const { roads, stations } = buildHighwaysGeoJSON(curEra, curShowHw, curFocused);
      roadsSrc.setData(roads);
      stationsSrc.setData(stations);
    }

    // Update optional floating focused-highway callout marker
    if (highwayCalloutMarkerRef.current) {
      highwayCalloutMarkerRef.current.remove();
      highwayCalloutMarkerRef.current = null;
    }
    if (curShowHw && curFocused && curEra.activeHighwayIds.includes(curFocused)) {
      const hw = ATLAS_HIGHWAYS.find((h) => h.id === curFocused);
      if (hw) {
        const mid = hw.coordinates[Math.floor(hw.coordinates.length / 2)];
        const pill = document.createElement("div");
        pill.className = `atlas-hw-callout ${curIsKm ? "font-khmer" : "font-display"}`;
        pill.textContent = curIsKm
          ? `${hw.shortName.km} · ${hw.lengthKm} គ.ម · ធម្មសាលា ${hw.restHouses}`
          : `${hw.shortName[curLang]} · ${hw.lengthKm} km · ${hw.restHouses} Rest Houses`;
        highwayCalloutMarkerRef.current = new maplibregl.Marker({
          element: pill,
          anchor: "bottom",
          offset: [0, -14],
        })
          .setLngLat(mid)
          .addTo(map);
      }
    }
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
    }, 4000);
    return () => window.clearInterval(id);
  }, [open, isPlaying]);

  const flyToSite = useCallback((site: AtlasSite) => {
    const map = mapRef.current;
    if (!map) return;
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
    const targetZoom = site.isGreaterAngkor ? 11.8 : site.isOutpost ? 8.2 : 9.0;
    map.flyTo({
      center: site.coords,
      zoom: targetZoom,
      pitch: site.isGreaterAngkor ? 34 : 20,
      bearing: site.isGreaterAngkor ? -6 : 0,
      padding: isDesktop ? { top: 80, bottom: 130, left: 40, right: 420 } : { top: 100, bottom: 260, left: 16, right: 16 },
      duration: 1100,
      essential: true,
    });
  }, []);

  const flyToEmpireOverview = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
    setFocusedHighwayId(null);
    map.flyTo({
      center: [104.1, 13.4],
      zoom: isDesktop ? 5.15 : 4.75,
      pitch: 10,
      bearing: 0,
      padding: isDesktop ? { top: 76, bottom: 135, left: 30, right: 410 } : { top: 90, bottom: 240, left: 16, right: 16 },
      duration: 1050,
      essential: true,
    });
  }, []);

  const flyToGreaterAngkor = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
    setFocusedHighwayId(null);
    map.flyTo({
      center: [103.89, 13.45],
      zoom: 11.2,
      pitch: 32,
      bearing: -6,
      padding: isDesktop ? { top: 80, bottom: 130, left: 40, right: 420 } : { top: 100, bottom: 260, left: 16, right: 16 },
      duration: 1100,
      essential: true,
    });
  }, []);

  const flyToHighway = useCallback((hwId: string | null) => {
    const map = mapRef.current;
    if (!map) return;
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
    setFocusedHighwayId(hwId);
    if (!hwId) {
      map.flyTo({
        center: [103.8, 13.85],
        zoom: 6.2,
        pitch: 16,
        bearing: 0,
        padding: isDesktop ? { top: 70, bottom: 130, left: 30, right: 420 } : { top: 90, bottom: 240, left: 16, right: 16 },
        duration: 1000,
        essential: true,
      });
      return;
    }
    const hw = ATLAS_HIGHWAYS.find((h) => h.id === hwId);
    if (!hw) return;
    const mid = hw.coordinates[Math.floor(hw.coordinates.length / 2)];
    map.flyTo({
      center: mid,
      zoom: hw.lengthKm > 280 ? 6.65 : 7.35,
      pitch: 22,
      bearing: 0,
      padding: isDesktop ? { top: 80, bottom: 130, left: 30, right: 420 } : { top: 90, bottom: 240, left: 16, right: 16 },
      duration: 1050,
      essential: true,
    });
  }, []);

  const handleToggleHighways = useCallback(() => {
    khmerAudio.playHoverChime(1.1);
    setShowHighways((prev) => {
      const next = !prev;
      if (next) {
        if (ATLAS_ERAS[eraIndex].activeHighwayIds.length === 0) {
          setEraIndex(4);
        }
        const map = mapRef.current;
        if (map && map.getZoom() > 8.8) {
          map.flyTo({
            center: [103.8, 13.9],
            zoom: 6.4,
            pitch: 18,
            bearing: 0,
            duration: 1050,
            essential: true,
          });
        }
      } else {
        setFocusedHighwayId(null);
      }
      return next;
    });
  }, [eraIndex]);

  // Initialize Hardware-Accelerated WebGL MapLibre GL Map once modal opens
  useEffect(() => {
    if (!open || !mapContainerRef.current) return;

    // Point MapLibre GL v6 Web Worker explicitly to our self-contained public bundle so Next.js serves strict JS MIME
    maplibregl.setWorkerUrl("/maplibre-gl-worker.js");
    maplibregl.setMaxParallelImageRequests(24);

    const initialEra = stateRef.current.era;
    const initialHighways = buildHighwaysGeoJSON(
      initialEra,
      stateRef.current.showHighways,
      stateRef.current.focusedHighwayId
    );
    const initialIsSat = stateRef.current.basemapMode === "satellite";
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          esriDark: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
              "https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 16,
            attribution: "© Esri",
          },
          esriRelief: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
              "https://services.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 13,
            attribution: "© Esri",
          },
          esriSatellite: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
              "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 18,
            attribution: "© Esri World Imagery",
          },
          "empire-mandala": {
            type: "geojson",
            data: buildEraTerritoryFeature(initialEra.mandalaRing),
          },
          "empire-core": {
            type: "geojson",
            data: buildEraTerritoryFeature(initialEra.territoryRing),
          },
          "tonle-sap-lake": {
            type: "geojson",
            data: STATIC_TONLE_SAP_GEOJSON,
          },
          "imperial-rivers": {
            type: "geojson",
            data: STATIC_RIVERS_GEOJSON,
          },
          "royal-highways": {
            type: "geojson",
            data: initialHighways.roads,
          },
          "highway-stations": {
            type: "geojson",
            data: initialHighways.stations,
          },
        },
        layers: [
          {
            id: "atlas-bg",
            type: "background",
            paint: { "background-color": "#0d0b08" },
          },
          // Antique Dark Relief Cartography (hidden with visibility:none when Satellite is active -> 0 tile fetches!)
          {
            id: "base-antique",
            type: "raster",
            source: "esriDark",
            layout: { visibility: initialIsSat ? "none" : "visible" },
            paint: {
              "raster-opacity": 1,
              "raster-fade-duration": 100,
              "raster-brightness-min": 0.04,
              "raster-brightness-max": 0.82,
              "raster-contrast": 0.28,
              "raster-saturation": -0.35,
            },
          },
          {
            id: "base-relief-overlay",
            type: "raster",
            source: "esriRelief",
            layout: { visibility: initialIsSat ? "none" : "visible" },
            paint: {
              "raster-opacity": 0.28,
              "raster-fade-duration": 100,
              "raster-brightness-max": 0.7,
              "raster-contrast": 0.4,
              "raster-saturation": -0.55,
            },
          },
          // High-Speed Native WebGL Satellite Imagery (ZERO CSS canvas filter, parallel ArcGIS hosts, fast fade!)
          {
            id: "base-satellite",
            type: "raster",
            source: "esriSatellite",
            layout: { visibility: initialIsSat ? "visible" : "none" },
            paint: {
              "raster-opacity": 1,
              "raster-fade-duration": 80,
              "raster-saturation": -0.14,
              "raster-contrast": 0.08,
              "raster-brightness-max": 0.94,
            },
          },

          // === TIER 2: OUTER MANDALA / VASSAL & TRIBUTARY SPHERE (10m coastline-clipped) ===
          {
            id: "mandala-fill",
            type: "fill",
            source: "empire-mandala",
            paint: {
              "fill-color": "#c9943e",
              "fill-opacity": initialIsSat ? 0.055 : 0.085,
            },
          },
          {
            id: "mandala-border",
            type: "line",
            source: "empire-mandala",
            paint: {
              "line-color": "#d9ab5a",
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.15, 10, 1.6],
              "line-opacity": 0.62,
              "line-dasharray": [4, 3.5],
            },
          },

          // === TIER 1: DIRECT IMPERIAL REALM / HEARTLAND (10m coastline-clipped, engraved double border) ===
          {
            id: "core-fill",
            type: "fill",
            source: "empire-core",
            paint: {
              "fill-color": "#dfa94e",
              "fill-opacity": initialIsSat ? 0.08 : 0.16,
            },
          },
          {
            id: "core-glow",
            type: "line",
            source: "empire-core",
            paint: {
              "line-color": "#e9b95f",
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 7, 10, 10],
              "line-blur": 6,
              "line-opacity": initialIsSat ? 0.22 : 0.3,
            },
          },
          {
            id: "core-border-outer",
            type: "line",
            source: "empire-core",
            paint: {
              "line-color": "#f5d48c",
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.8, 10, 2.5],
              "line-opacity": 0.92,
            },
          },
          {
            id: "core-border-inner",
            type: "line",
            source: "empire-core",
            paint: {
              "line-color": "#fff3d1",
              "line-width": 0.85,
              "line-offset": 3,
              "line-opacity": 0.45,
              "line-dasharray": [8, 4],
            },
          },

          // === REAL 10m HYDRAULIC CIVILIZATION WATERWAYS (Mekong, Tonle Sap, Chao Phraya, Mun-Chi) ===
          {
            id: "tonle-sap-fill",
            type: "fill",
            source: "tonle-sap-lake",
            layout: { visibility: stateRef.current.showRivers ? "visible" : "none" },
            paint: {
              "fill-color": "#2f6b73",
              "fill-opacity": initialIsSat ? 0.08 : 0.48,
            },
          },
          {
            id: "tonle-sap-outline",
            type: "line",
            source: "tonle-sap-lake",
            layout: { visibility: stateRef.current.showRivers ? "visible" : "none" },
            paint: {
              "line-color": "#7ec0c4",
              "line-width": 1.1,
              "line-opacity": initialIsSat ? 0.25 : 0.65,
            },
          },
          {
            id: "rivers-tributary",
            type: "line",
            source: "imperial-rivers",
            filter: ["==", ["get", "tier"], "tributary"],
            layout: {
              visibility: stateRef.current.showRivers ? "visible" : "none",
              "line-cap": "round",
              "line-join": "round",
            },
            paint: {
              "line-color": "#6aa5ab",
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.75, 9, 1.4],
              "line-opacity": initialIsSat ? 0.22 : 0.42,
            },
          },
          {
            id: "rivers-primary",
            type: "line",
            source: "imperial-rivers",
            filter: ["==", ["get", "tier"], "primary"],
            layout: {
              visibility: stateRef.current.showRivers ? "visible" : "none",
              "line-cap": "round",
              "line-join": "round",
            },
            paint: {
              "line-color": "#80c2c9",
              "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.35, 9, 2.3],
              "line-opacity": initialIsSat ? 0.3 : 0.62,
            },
          },

          // === 6 ANCIENT KHMER ROYAL HIGHWAYS & HYDRAULIC CORRIDOR (100% GPU WebGL!) ===
          {
            id: "highways-glow",
            type: "line",
            source: "royal-highways",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": [
                "case",
                ["==", ["get", "kind"], "hydraulic-corridor"],
                "#5cc6cf",
                "#ff9a2e",
              ],
              "line-width": ["case", ["==", ["get", "focused"], 1], 11, 7],
              "line-blur": 5,
              "line-opacity": [
                "case",
                ["==", ["get", "dimmed"], 1],
                0.08,
                ["==", ["get", "focused"], 1],
                0.48,
                0.28,
              ],
            },
          },
          {
            id: "highways-core",
            type: "line",
            source: "royal-highways",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": [
                "case",
                ["==", ["get", "kind"], "hydraulic-corridor"],
                "#9ae6ec",
                ["==", ["get", "focused"], 1],
                "#fff1c7",
                "#ffbe5c",
              ],
              "line-width": ["case", ["==", ["get", "focused"], 1], 3.4, 2.2],
              "line-opacity": ["case", ["==", ["get", "dimmed"], 1], 0.25, 0.94],
            },
          },
          {
            id: "highways-dash",
            type: "line",
            source: "royal-highways",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#fff9ea",
              "line-width": ["case", ["==", ["get", "focused"], 1], 1.5, 1.0],
              "line-dasharray": [2.2, 4.5],
              "line-opacity": ["case", ["==", ["get", "dimmed"], 1], 0.14, 0.78],
            },
          },
          {
            id: "highway-stations-dots",
            type: "circle",
            source: "highway-stations",
            paint: {
              "circle-radius": ["case", ["==", ["get", "focused"], 1], 4.2, 3.0],
              "circle-color": [
                "case",
                ["==", ["get", "kind"], "hydraulic-corridor"],
                "#d8fbff",
                "#fff2cc",
              ],
              "circle-stroke-color": [
                "case",
                ["==", ["get", "kind"], "hydraulic-corridor"],
                "#1d666e",
                "#8f4710",
              ],
              "circle-stroke-width": 1.4,
              "circle-opacity": ["case", ["==", ["get", "dimmed"], 1], 0.22, 0.95],
              "circle-stroke-opacity": ["case", ["==", ["get", "dimmed"], 1], 0.22, 0.95],
            },
          },
        ],
      },
      center: [104.1, 13.4],
      zoom: isDesktop ? 5.15 : 4.75,
      minZoom: 4.4,
      maxZoom: 17.5,
      pitch: 10,
      maxPitch: 55,
      attributionControl: false,
      fadeDuration: 100,
      maxTileCacheSize: 512,
      maxTileCacheZoomLevels: 6,
      cancelPendingTileRequestsWhileZooming: true,
      refreshExpiredTiles: false,
    });

    if (isDesktop) {
      map.setPadding({ top: 76, bottom: 135, left: 30, right: 410 });
    }

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");

    // Re-run collision decluttering ONLY when zoom/pan finishes (0ms cost during wheel/pinch zoom!)
    map.on("zoomend", layoutMarkersAndLabels);
    map.on("moveend", layoutMarkersAndLabels);
    map.on("resize", layoutMarkersAndLabels);

    map.on("load", () => {
      // 1. Create delicate cartographic historical province / vassal watermark labels
      regionMarkersRef.current = ATLAS_REGION_LABELS.map((region) => {
        const el = document.createElement("div");
        el.className = "atlas-region-label";
        el.dataset.tier = region.tier;

        const titleEl = document.createElement("span");
        titleEl.className = "atlas-region-title";
        const subEl = document.createElement("span");
        subEl.className = "atlas-region-sub";
        el.appendChild(titleEl);
        el.appendChild(subEl);

        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(region.coords)
          .addTo(map);

        return { region, marker, el, titleEl, subEl };
      });

      // 2. Create interactive HTML markers for all 20 sites (12 photographic sanctuaries + 8 frontier outposts)
      siteMarkersRef.current = ATLAS_SITES.map((site) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "atlas-pin group";
        el.setAttribute("aria-label", site.name.en);

        el.innerHTML = `
          <span class="atlas-pin-ring"></span>
          <span class="atlas-pin-dot"></span>
          <span class="atlas-pin-label"></span>
        `;

        const labelEl = el.querySelector(".atlas-pin-label") as HTMLSpanElement;

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          khmerAudio.playHoverChime(1.14);
          setSelectedSiteId(site.id);
          setDirectoryTab(site.isOutpost ? "outposts" : "sanctuaries");
          setDrawerOpen(true);
          flyToSite(site);
        });

        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(site.coords)
          .addTo(map);

        return { site, marker, el, labelEl };
      });

      setMapReady(true);
      syncGeoJSONSources();
      layoutMarkersAndLabels();
    });

    mapRef.current = map;

    return () => {
      if (highwayCalloutMarkerRef.current) {
        highwayCalloutMarkerRef.current.remove();
        highwayCalloutMarkerRef.current = null;
      }
      siteMarkersRef.current.forEach((m) => m.marker.remove());
      siteMarkersRef.current = [];
      regionMarkersRef.current.forEach((m) => m.marker.remove());
      regionMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [open, flyToSite, layoutMarkersAndLabels, syncGeoJSONSources]);

  // Update WebGL GeoJSON layers whenever era, roads toggle, focus, or language changes
  useEffect(() => {
    if (!mapReady) return;
    syncGeoJSONSources();
  }, [era, showHighways, focusedHighwayId, lang, mapReady, syncGeoJSONSources]);

  // Update marker visibility & collision-free label placement when era, selection, or language changes
  useEffect(() => {
    if (!mapReady) return;
    layoutMarkersAndLabels();
  }, [era, selectedSiteId, lang, mapReady, layoutMarkersAndLabels]);

  // Switch cleanly between Antique Relief & Satellite using visibility:"none" (stops background tile fetches!)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const isSat = basemapMode === "satellite";

    map.setLayoutProperty("base-antique", "visibility", isSat ? "none" : "visible");
    map.setLayoutProperty("base-relief-overlay", "visibility", isSat ? "none" : "visible");
    map.setLayoutProperty("base-satellite", "visibility", isSat ? "visible" : "none");

    // Tune overlay fill & water opacity subtly so Satellite imagery remains razor-sharp underneath
    map.setPaintProperty("core-fill", "fill-opacity", isSat ? 0.08 : 0.16);
    map.setPaintProperty("core-glow", "line-opacity", isSat ? 0.2 : 0.3);
    map.setPaintProperty("mandala-fill", "fill-opacity", isSat ? 0.05 : 0.085);
    map.setPaintProperty("tonle-sap-fill", "fill-opacity", isSat ? 0.06 : 0.48);
    map.setPaintProperty("tonle-sap-outline", "line-opacity", isSat ? 0.22 : 0.65);
    map.setPaintProperty("rivers-primary", "line-opacity", isSat ? 0.28 : 0.62);
    map.setPaintProperty("rivers-tributary", "line-opacity", isSat ? 0.18 : 0.42);
  }, [basemapMode, mapReady]);

  // Toggle river network layer visibility cleanly in WebGL
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const vis = showRivers ? "visible" : "none";
    map.setLayoutProperty("tonle-sap-fill", "visibility", vis);
    map.setLayoutProperty("tonle-sap-outline", "visibility", vis);
    map.setLayoutProperty("rivers-primary", "visibility", vis);
    map.setLayoutProperty("rivers-tributary", "visibility", vis);
  }, [showRivers, mapReady]);

  // Smoothly adjust camera padding when desktop right drawer opens/collapses
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || typeof window === "undefined" || window.innerWidth < 768) return;
    map.easeTo({
      padding: drawerOpen
        ? { top: 70, bottom: 130, left: 30, right: 420 }
        : { top: 70, bottom: 130, left: 30, right: 30 },
      duration: 450,
    });
  }, [drawerOpen, mapReady]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]"
      role="dialog"
      aria-modal="true"
      aria-label="Khmer Empire Interactive WebGL Atlas"
    >
      {/* Pure GPU-friendly styling — NO CSS filter on .maplibregl-canvas! */}
      <style jsx global>{`
        .maplibregl-ctrl-group {
          background: rgba(16, 13, 9, 0.88) !important;
          border: 1px solid rgba(214, 171, 98, 0.28) !important;
          border-radius: 999px !important;
          overflow: hidden;
          margin-top: 76px !important;
          margin-left: 20px !important;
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

        /* Historical Province & Vassal Watermark Labels (MUST remain position: absolute for MapLibre Marker!) */
        .atlas-region-label {
          position: absolute !important;
          top: 0;
          left: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          user-select: none;
          text-align: center;
          white-space: nowrap;
          transition: opacity 0.25s ease;
        }
        .atlas-region-title {
          font-size: 11px;
          letter-spacing: 0.22em;
          color: rgba(246, 224, 174, 0.58);
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.92);
        }
        .atlas-region-title.font-khmer {
          letter-spacing: 0 !important;
          font-size: 12px;
        }
        .atlas-region-label[data-tier="heartland"] .atlas-region-title {
          font-size: 12.5px;
          letter-spacing: 0.26em;
          color: rgba(252, 232, 182, 0.74);
        }
        .atlas-region-label[data-tier="heartland"] .atlas-region-title.font-khmer {
          letter-spacing: 0 !important;
          font-size: 13.5px;
        }
        .atlas-region-label[data-tier="vassal"] .atlas-region-title {
          font-size: 10px;
          letter-spacing: 0.2em;
          color: rgba(224, 188, 124, 0.56);
        }
        .atlas-region-label[data-tier="vassal"] .atlas-region-title.font-khmer {
          letter-spacing: 0 !important;
          font-size: 11px;
        }
        .atlas-region-sub {
          margin-top: 1px;
          font-size: 9.5px;
          font-style: italic;
          letter-spacing: 0.05em;
          color: rgba(214, 186, 136, 0.46);
          text-shadow: 0 1px 6px rgba(0, 0, 0, 0.94);
        }
        .atlas-region-sub.font-khmer {
          font-style: normal;
          letter-spacing: 0 !important;
        }

        /* Focused Royal Highway Callout Pill */
        .atlas-hw-callout {
          position: absolute !important;
          top: 0;
          left: 0;
          pointer-events: none;
          white-space: nowrap;
          font-size: 11px;
          letter-spacing: 0.04em;
          color: #fff4d6;
          background: rgba(20, 13, 6, 0.92);
          border: 1px solid rgba(255, 190, 92, 0.78);
          padding: 4px 12px;
          border-radius: 999px;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.72);
        }

        /* Site Pins & Collision-Managed Directional Labels (MUST stay position: absolute so MapLibre transform locks to exact GPS!) */
        .atlas-pin {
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
        .atlas-pin-dot {
          width: 9px;
          height: 9px;
          border-radius: 9999px;
          background: #d9ae62;
          border: 2px solid #0d0a07;
          box-shadow: 0 0 10px rgba(217, 174, 98, 0.72);
          transition: transform 0.2s ease, background 0.2s ease;
        }
        .atlas-pin[data-capital="true"] .atlas-pin-dot {
          width: 11px;
          height: 11px;
          background: #f5d386;
          box-shadow: 0 0 14px rgba(245, 211, 134, 0.85);
        }
        .atlas-pin[data-outpost="true"] .atlas-pin-dot {
          width: 8px;
          height: 8px;
          border-radius: 2px;
          transform: rotate(45deg);
          background: #e3a756;
          border: 1.5px solid #120c06;
        }
        .atlas-pin[data-selected="true"] .atlas-pin-dot {
          width: 13px;
          height: 13px;
          background: #fff3d1;
          box-shadow: 0 0 20px rgba(255, 224, 150, 0.95);
        }
        .atlas-pin-ring {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          border: 1px solid rgba(242, 205, 130, 0.6);
          opacity: 0;
          transform: scale(0.7);
          transition: opacity 0.22s ease, transform 0.22s ease;
        }
        .atlas-pin:hover .atlas-pin-ring,
        .atlas-pin[data-selected="true"] .atlas-pin-ring {
          opacity: 1;
          transform: scale(1.15);
        }

        .atlas-pin-label {
          position: absolute;
          white-space: nowrap;
          font-size: 10.5px;
          letter-spacing: 0.03em;
          color: #f3e4c6;
          background: rgba(12, 10, 7, 0.86);
          border: 1px solid rgba(214, 171, 98, 0.34);
          padding: 2px 8px;
          border-radius: 999px;
          pointer-events: none;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.65);
          transition: opacity 0.18s ease, transform 0.18s ease;
        }
        .atlas-pin-label.font-khmer {
          letter-spacing: 0;
        }
        .atlas-pin[data-outpost="true"] .atlas-pin-label {
          color: #e8cda0;
          border-color: rgba(227, 167, 86, 0.34);
          background: rgba(18, 12, 7, 0.84);
          font-size: 10px;
        }
        /* Directional placements chosen by collision solver */
        .atlas-pin[data-placement="top"] .atlas-pin-label,
        .atlas-pin:not([data-placement]) .atlas-pin-label {
          bottom: calc(100% + 5px);
          left: 50%;
          transform: translateX(-50%);
        }
        .atlas-pin[data-placement="bottom"] .atlas-pin-label {
          top: calc(100% + 5px);
          left: 50%;
          transform: translateX(-50%);
        }
        .atlas-pin[data-placement="left"] .atlas-pin-label {
          right: calc(100% + 6px);
          top: 50%;
          transform: translateY(-50%);
        }
        .atlas-pin[data-placement="right"] .atlas-pin-label {
          left: calc(100% + 6px);
          top: 50%;
          transform: translateY(-50%);
        }
        /* Collision-tucked labels stay cleanly hidden until hovered or zoomed in */
        .atlas-pin-label[data-hidden="true"] {
          opacity: 0;
        }
        .atlas-pin:hover .atlas-pin-label[data-hidden="true"] {
          opacity: 1;
          z-index: 40;
        }
        .atlas-pin:hover {
          z-index: 40 !important;
        }
        .atlas-pin[data-selected="true"] .atlas-pin-label {
          background: rgba(44, 30, 12, 0.95);
          border-color: rgba(245, 209, 134, 0.88);
          color: #fff6df;
          font-size: 11.5px;
          opacity: 1 !important;
        }
      `}</style>

      {/* Full-Bleed Real WebGL MapLibre Canvas */}
      <div className="relative h-full w-full overflow-hidden">
        <div ref={mapContainerRef} className="h-full w-full touch-auto" />

        {/* Subtle Editorial Warm Parchment Peripheral Vignette (pure static CSS, zero canvas readback) */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            basemapMode === "satellite"
              ? "bg-[radial-gradient(ellipse_85%_80%_at_45%_50%,transparent_58%,rgba(7,6,5,0.52)_100%)]"
              : "bg-[radial-gradient(ellipse_80%_75%_at_45%_50%,rgba(196,144,68,0.06)_0%,transparent_52%,rgba(7,6,5,0.72)_100%)]"
          }`}
        />

        {/* TOP FLOATING EDITORIAL HEADER BAR */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-7 sm:py-5">
          {/* Left Title */}
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#d6ab62]/28 bg-[#0f0c08]/88 px-4 py-2 backdrop-blur-md">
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

          {/* Center Map Controls */}
          <div className="pointer-events-auto hidden items-center gap-1 rounded-full border border-[#d6ab62]/25 bg-[#0f0c08]/90 p-1 backdrop-blur-md md:flex">
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.06);
                setBasemapMode((m) => (m === "antique" ? "satellite" : "antique"));
              }}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition-all ${
                basemapMode === "satellite"
                  ? "bg-[#2e2111] text-[#fff1d4]"
                  : "text-[#cbb89a]/85 hover:text-[#fff1d4]"
              }`}
            >
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.16em] uppercase"}>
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
                  ? "border border-[#d6ab62]/50 bg-[#2c1f10] text-[#fff0cf]"
                  : "border border-transparent text-[#cbb89a]/60 hover:text-[#fff1d4]"
              }`}
            >
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.16em] uppercase"}>
                {isKm ? "ផ្លូវរាជ្យ" : "Roads"}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  showHighways ? "bg-[#f2cd82] shadow-[0_0_8px_#f2cd82]" : "bg-[#8d795b]/40"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.08);
                setShowRivers((r) => !r);
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] transition-all ${
                showRivers
                  ? "border border-[#6bb5bc]/45 bg-[#122629] text-[#d5f4f7]"
                  : "border border-transparent text-[#cbb89a]/60 hover:text-[#fff1d4]"
              }`}
            >
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.16em] uppercase"}>
                {isKm ? "ប្រព័ន្ធទន្លេ" : "Rivers"}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  showRivers ? "bg-[#7acbd3]" : "bg-[#8d795b]/40"
                }`}
              />
            </button>

            <span className="h-3.5 w-[1px] bg-[#d6ab62]/20" />

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.12);
                flyToGreaterAngkor();
              }}
              className="whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] text-[#e6d1ab] transition-colors hover:bg-[#241a0e] hover:text-white"
            >
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.16em] uppercase"}>
                {isKm ? "អង្គរ" : "Angkor"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.0);
                flyToEmpireOverview();
              }}
              className="whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] text-[#e6d1ab] transition-colors hover:bg-[#241a0e] hover:text-white"
            >
              <span className={isKm ? "font-khmer" : "font-display text-[10px] tracking-[0.16em] uppercase"}>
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
              aria-label="Close Imperial Atlas"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ab62]/35 bg-[#0f0c08]/88 text-[#f4e2be] backdrop-blur-md transition-colors hover:border-[#f0c97a] hover:bg-[#2a1f10]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* FLOATING ROYAL HIGHWAYS ROUTE SELECTOR (All 6 Historical LARP Routes, cleanly wrapped) */}
        {showHighways && era.activeHighwayIds.length > 0 && (
          <div className="pointer-events-auto absolute left-20 top-[76px] z-20 hidden max-w-[min(640px,calc(100vw-510px))] flex-wrap items-center gap-1.5 md:flex">
            {ATLAS_HIGHWAYS.filter((hw) => era.activeHighwayIds.includes(hw.id)).map((hw) => {
              const active = focusedHighwayId === hw.id;
              const isWater = hw.kind === "hydraulic-corridor";
              return (
                <button
                  key={hw.id}
                  type="button"
                  onClick={() => {
                    khmerAudio.playHoverChime(1.14);
                    flyToHighway(active ? null : hw.id);
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] backdrop-blur-md transition-all ${
                    active
                      ? isWater
                        ? "border-[#8ce3eb] bg-[#102d32]/95 text-[#e4fbff]"
                        : "border-[#ffbe5c] bg-[#36220e]/95 text-[#fff2d4]"
                      : isWater
                      ? "border-[#6ebcc4]/30 bg-[#0d1618]/85 text-[#bfe5e8] hover:border-[#8ce3eb]/70"
                      : "border-[#ffbe5c]/30 bg-[#120d08]/85 text-[#e6cfb0] hover:border-[#ffbe5c]/70 hover:text-white"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isWater ? "bg-[#7ad8e0]" : "bg-[#ffbe5c]"
                    }`}
                  />
                  <span className={isKm ? "font-khmer" : ""}>
                    {hw.shortName[lang]} · {hw.lengthKm} {isKm ? "គ.ម" : "km"}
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
              onClick={() => setShowRivers((r) => !r)}
              className={`rounded-full border px-3 py-1 text-[10.5px] backdrop-blur-md ${
                showRivers
                  ? "border-[#7acbd3]/60 bg-[#122629]/90 text-[#d5f4f7]"
                  : "border-[#d6ab62]/25 bg-[#0f0c08]/88 text-[#bfa886]/70"
              }`}
            >
              <span className={isKm ? "font-khmer" : "font-display uppercase"}>
                {isKm ? "ទន្លេ" : "Rivers"}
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

        {/* RIGHT EDITORIAL DOSSIER DRAWER */}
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
            {/* Photographic Sanctuary Header OR Antique Cartographic Plate for Frontier Outposts */}
            {selectedSite.photo ? (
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
            ) : (
              <div className="relative flex aspect-[16/8] w-full flex-col justify-between overflow-hidden border-b border-[#d6ab62]/20 bg-[radial-gradient(circle_at_75%_25%,rgba(224,168,76,0.22),rgba(18,13,8,0.96)_70%)] p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ab62]/40 bg-[#1a1209]/80 px-2.5 py-0.5 text-[9.5px] tracking-[0.18em] text-[#f0cc80] uppercase">
                    <Compass className="h-3 w-3" />
                    {isKm ? "បន្ទាយ និងមជ្ឈមណ្ឌលព្រំដែន" : "IMPERIAL FRONTIER OUTPOST"}
                  </span>
                  <Landmark className="h-5 w-5 text-[#d6ab62]/40" />
                </div>
                <div className="flex items-end justify-between">
                  <span className="font-display text-[11px] tracking-[0.18em] text-[#e6d2ad]/90">
                    {selectedSite.coordsDisplay}
                  </span>
                  <span className="font-display text-[10px] tracking-[0.16em] text-[#d6ab62]/75">
                    {selectedSite.yearLabel.en}
                  </span>
                </div>
              </div>
            )}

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
                  className={`mt-5 flex w-full items-center justify-center border border-[#d6ab62]/65 bg-[#251b0e] px-4 py-2.5 text-[#fff2d4] transition-colors hover:border-[#f2cd82] hover:bg-[#352613] ${
                    isKm
                      ? "font-khmer text-[12.5px]"
                      : "font-display text-[10.5px] tracking-[0.22em] uppercase"
                  }`}
                >
                  <span>
                    {isKm
                      ? "ទស្សនាការសាងសង់ 3D នៃប្រាសាទនេះ"
                      : "Open 3D Construction Documentary"}
                  </span>
                </button>
              )}

              {/* Directory Strip: 12 Sanctuaries | 8 Frontier Outposts */}
              <div className="mt-6 border-t border-[#d6ab62]/15 pt-4">
                <div className="mb-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDirectoryTab("sanctuaries")}
                    className={`rounded-full px-2.5 py-1 text-[10.5px] transition-colors ${
                      directoryTab === "sanctuaries"
                        ? "bg-[#2c1f10] text-[#fff0cf]"
                        : "text-[#bfa886]/70 hover:text-[#eddab8]"
                    }`}
                  >
                    <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.18em] uppercase"}>
                      {isKm ? "ប្រាសាទស្នូល (១២)" : "Sanctuaries (12)"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirectoryTab("outposts")}
                    className={`rounded-full px-2.5 py-1 text-[10.5px] transition-colors ${
                      directoryTab === "outposts"
                        ? "bg-[#2c1f10] text-[#fff0cf]"
                        : "text-[#bfa886]/70 hover:text-[#eddab8]"
                    }`}
                  >
                    <span className={isKm ? "font-khmer" : "font-display text-[9.5px] tracking-[0.18em] uppercase"}>
                      {isKm ? "ព្រំដែនចក្រភព (៨)" : "Frontier Outposts (8)"}
                    </span>
                  </button>
                </div>

                {directoryTab === "sanctuaries" ? (
                  <div className="grid grid-cols-3 gap-2">
                    {primarySanctuaries.map((s) => {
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
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {frontierOutposts.map((s) => {
                      const active = s.id === selectedSite.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            khmerAudio.playHoverChime(1.08);
                            setSelectedSiteId(s.id);
                            // Jump to peak era if outpost isn't active in current era
                            if (!era.activeSiteIds.includes(s.id)) {
                              setEraIndex(4);
                            }
                            flyToSite(s);
                          }}
                          className={`flex flex-col rounded-lg border px-3 py-2 text-left transition-all ${
                            active
                              ? "border-[#f2cd82] bg-[#2a1e0f]"
                              : "border-[#d6ab62]/20 bg-[#140f0a] hover:border-[#d6ab62]/55"
                          }`}
                        >
                          <span
                            className={`truncate text-[11px] text-[#f6e8cc] ${
                              isKm ? "font-khmer" : "font-display text-[10px] tracking-wider"
                            }`}
                          >
                            {s.name[lang].split(" (")[0]}
                          </span>
                          <span className="mt-0.5 truncate text-[9.5px] text-[#bfa886]/75">
                            {s.region[lang].split(" ·")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* BOTTOM-LEFT CARTOGRAPHIC LEGEND + CHRONICLE TIMELINE SCRUBBER (Desktop & Tablet) */}
        <div className="pointer-events-none absolute bottom-5 left-5 z-20 hidden w-[min(660px,calc(100vw-465px))] flex-col gap-2 md:flex">
          {/* Compact Historical Cartographic Legend */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 self-start rounded-full border border-[#d6ab62]/22 bg-[#0d0a07]/86 px-3.5 py-1.5 text-[10px] text-[#d9c7a6] backdrop-blur-md">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-3.5 rounded-[2px] border border-[#f5d48c] bg-[#dfa94e]/35" />
              <span className={isKm ? "font-khmer" : "font-display tracking-[0.12em] uppercase"}>
                {isKm ? "ដែនដីគ្រប់គ្រងផ្ទាល់" : "Direct Realm"}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-3.5 rounded-[2px] border border-dashed border-[#d9ab5a] bg-[#c9943e]/18" />
              <span className={isKm ? "font-khmer" : "font-display tracking-[0.12em] uppercase"}>
                {isKm ? "ដែនឥទ្ធិពល / ចំណុះ" : "Mandala Vassals"}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-[2px] w-3.5 bg-[#ffbe5c]" />
              <span className={isKm ? "font-khmer" : "font-display tracking-[0.12em] uppercase"}>
                {isKm ? "ផ្លូវរាជ្យ" : "Royal Roads"}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rotate-45 bg-[#e3a756]" />
              <span className={isKm ? "font-khmer" : "font-display tracking-[0.12em] uppercase"}>
                {isKm ? "បន្ទាយព្រំដែន" : "Frontier"}
              </span>
            </span>
          </div>

          {/* Chronicle Timeline Scrubber */}
          <div className="pointer-events-auto rounded-2xl border border-[#d6ab62]/25 bg-[#0d0a07]/90 px-4 py-3 backdrop-blur-xl">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pb-2.5">
              <div className="min-w-0">
                <span
                  className={`text-[#f2cd82] ${
                    isKm ? "font-khmer text-[12.5px] font-medium" : "font-display text-[12px] tracking-[0.16em]"
                  }`}
                >
                  {era.yearLabel[lang]} · {era.eraTitle[lang]}
                </span>
                <span
                  className={`ml-2 text-[#cbb89a]/80 ${
                    isKm ? "font-khmer text-[11.5px]" : "text-[11.5px]"
                  }`}
                >
                  {era.king[lang]}
                </span>
              </div>
              <span className={`shrink-0 text-[10px] text-[#bfa886]/80 ${isKm ? "font-khmer" : "font-display tracking-[0.14em]"}`}>
                {era.areaLabel[lang]}
                {era.hospitalsCount > 0
                  ? isKm
                    ? ` · មន្ទីរពេទ្យ ${era.hospitalsCount} · ធម្មសាលា ${era.restHousesCount}`
                    : ` · ${era.hospitalsCount} Hospitals · ${era.restHousesCount} Rest Houses`
                  : isKm
                  ? ` · ធម្មសាលា ${era.restHousesCount}`
                  : ` · ${era.restHousesCount} Rest Houses`}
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
    </div>
  );
}
