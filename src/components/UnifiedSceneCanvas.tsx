"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { khmerAudio } from "@/lib/audioEngine";
import { createAngkorTempleHall } from "@/lib/khmer3DModels";
import {
  SCULPT_PARTICLE_COUNT,
  AlignedParticleCloud,
  sampleSculptureToParticles,
} from "@/lib/sculptureParticleSampler";

export type SandPhase = "solid" | "dissolving" | "particles" | "reforming";

interface UnifiedSceneCanvasProps {
  sectionIndex: number; // 0: Hero, 1: Angkor Wat, 2: Bayon, 3: Gateway, 4: Monuments
  monumentIndex: number; // 0: Angkor Wat, 1: Bayon, 2: Koh Ker
  isLoaded: boolean;
  detailOpen: boolean;
  sandPhase: SandPhase;
  mandalaProgress: number; // 0..1 slow circular Mandala opening progress
  onUserSandInteract?: () => void;
  onCrystalClick: (realmId: "angkor-wat" | "bayon") => void;
  onCrystalHoverChange?: (hovering: boolean) => void;
  onSceneReady?: () => void;
}

/**
 * 3D Relief-Displaced Sandstone Sculpture Shader with synchronized Golden Wave Dissolve
 * - uWave = 0.0: 100% pure untouched carved 3D sculpture (zero artifacts!)
 * - uWave: 0.0 -> 1.0: Golden monsoon erosion wave sweeps diagonally from upper-right to lower-left,
 *   melting stone millimeter-by-millimeter right as the 88,000 aligned particles peel loose!
 */
const SCULPT_WAVE_VERTEX = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uDepthScale;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;
    vec3 displaced = position + normal * (depth * uDepthScale);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const SCULPT_WAVE_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uWave; // 0.0 = 100% solid 3D, 1.0 = 100% dissolved into aligned particles
  uniform float uTime;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.015) discard;

    // Fast path: 100% untouched pure 3D sculpture at rest!
    if (uWave <= 0.002) {
      gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
      return;
    }

    // Diagonal wind wave from upper-right (0.0) to lower-left (1.0)
    float diag = (1.0 - vUv.x) * 0.54 + (1.0 - vUv.y) * 0.46;
    float grainN = noise(vUv * 18.0 + uTime * 0.06) * 0.16 + noise(vUv * 48.0) * 0.07;
    float front = uWave * 1.48 - 0.18;

    // localKeep: 1.0 = still solid carved stone, 0.0 = already turned into living sand
    float localKeep = smoothstep(front - 0.15, front + 0.15, diag + grainN);
    if (localKeep < 0.01) discard;

    // Subtle sunlit golden-sandstone erosion rim right along the active wave front
    float edgeGlow = smoothstep(0.04, 0.48, localKeep) * (1.0 - smoothstep(0.48, 0.95, localKeep));
    vec3 col = mix(tex.rgb, vec3(0.95, 0.80, 0.50), edgeGlow * 0.72);

    gl_FragColor = vec4(col, tex.a * localKeep * uOpacity);
  }
`;

/**
 * 88,000 Exact Pixel-Aligned Sandstone Particle Shader
 * Uses the EXACT same diagonal wave front + sculpture UV so particles emerge at the exact millimeter
 * where the 3D stone dissolves, then swirl organically around the cursor and spring back smoothly!
 */
const ALIGNED_PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uWave;       // 0.0 = hidden (solid 3D shown), 1.0 = 100% living sand particles
  uniform float uMorph;      // 0.0 -> 1.0 fluid sand morph between monuments
  uniform vec3 uMouse3D;
  uniform vec3 uMouseVel;
  uniform float uHoverStrength;
  uniform float uInteractionRadius;
  uniform float uPixelRatio;
  uniform float uPointScale;

  attribute vec3 aPosB;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute vec2 aUvA;
  attribute vec2 aUvB;
  attribute float aSize;
  attribute vec3 aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float m = clamp((uMorph * 1.38) - aSeed.x * 0.38, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);

    vec3 pos = mix(position, aPosB, m);
    vec3 col = mix(aColorA, aColorB, m);
    vec2 uv = mix(aUvA, aUvB, m);

    // Exact matching diagonal golden wind wave from upper-right to lower-left
    float diag = (1.0 - uv.x) * 0.54 + (1.0 - uv.y) * 0.46;
    float grainN = aSeed.y * 0.21;
    float front = uWave * 1.48 - 0.18;

    // sandAppear = 0.0 when still solid 3D stone -> 1.0 when released as living sand
    float sandAppear = 1.0 - smoothstep(front - 0.16, front + 0.16, diag + grainN);
    // Keep fully visible during active slide morphs
    float morphArc = sin(m * 3.14159265);
    sandAppear = max(sandAppear, morphArc);

    if (sandAppear < 0.015) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vColor = col;
      return;
    }

    // Graceful wind-peel curl right as each stone grain breaks free along the wave front!
    float peel = sin(clamp(sandAppear, 0.0, 1.0) * 3.14159265);
    vec3 windPeel = vec3(
      0.16 + (aSeed.x - 0.35) * 0.28,
      0.14 + (aSeed.z - 0.35) * 0.24,
      (aSeed.y - 0.5) * 0.38
    ) * peel;
    pos += windPeel;

    // Sweeping 3D orbital sandstone stream during monument-to-monument morphs
    if (morphArc > 0.001) {
      float sw = aSeed.y * 6.283185 + m * 3.2;
      pos += vec3(
        cos(sw) * (0.55 + aSeed.z * 1.05),
        sin(sw * 0.85) * (0.38 + aSeed.x * 0.72),
        sin(sw) * (0.52 + aSeed.y * 0.9)
      ) * morphArc;
    }

    // Continuous subtle organic sandstone drift & breathing while in living sand state
    float liveAmt = smoothstep(0.2, 1.0, sandAppear);
    pos.x += sin(pos.y * 2.0 + uTime * 0.9 + aSeed.x * 6.28) * 0.024 * liveAmt;
    pos.y += cos(pos.x * 1.8 + uTime * 0.78 + aSeed.y * 6.28) * 0.02 * liveAmt + sin(uTime * 0.55 + aSeed.z * 6.28) * 0.012 * liveAmt;
    pos.z += sin((pos.x + pos.y) * 1.4 + uTime * 0.7 + aSeed.z * 6.28) * 0.028 * liveAmt;

    // Organic interactive sand scattering, swirling vortex ribbons, and directional wake (no circular hole!)
    vec2 diff = pos.xy - uMouse3D.xy;
    float dist = length(diff);
    float ang = atan(diff.y, diff.x);
    float organicShape = 0.74
      + 0.25 * sin(ang * 3.0 + uTime * 1.45 + aSeed.x * 6.2831)
      + 0.17 * cos(ang * 5.0 - uTime * 1.85 + aSeed.y * 6.2831);
    float localRadius = uInteractionRadius * organicShape * (0.62 + aSeed.z * 0.78);
    float influence = exp(-(dist * dist) / max(0.08, localRadius * localRadius)) * uHoverStrength * liveAmt;

    float heat = 0.0;
    if (influence > 0.002) {
      vec2 radialDir = dist > 0.001 ? normalize(diff) : vec2(cos(aSeed.x * 6.2831), sin(aSeed.x * 6.2831));
      vec2 tangentDir = vec2(-radialDir.y, radialDir.x);

      float velMag = length(uMouseVel.xy);
      // Individual grains vary in inertia so sand parts into porous, feathered filaments instead of a sharp ring
      float grainInertia = 0.3 + pow(aSeed.z, 1.35) * 1.35;
      float swirlSign = aSeed.x > 0.5 ? 1.0 : -1.0;

      vec2 scatter = radialDir * influence * (0.24 + velMag * 1.45) * grainInertia;
      vec2 swirl = tangentDir * influence * (0.38 + velMag * 0.95 + sin(uTime * 2.4 + aSeed.y * 6.2831) * 0.14) * swirlSign * (0.55 + aSeed.y * 0.8);
      vec2 wake = uMouseVel.xy * influence * 3.6 * grainInertia;

      pos.xy += scatter + swirl + wake;
      pos.z += influence * (0.48 + velMag * 1.1) * (aSeed.y - 0.35);
      heat = clamp(influence * (0.78 + velMag * 4.5) * (0.65 + aSeed.z * 0.55), 0.0, 1.0);
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = 225.0 / max(1.2, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPointScale * uPixelRatio * (depthScale * 0.038) * (1.0 + heat * 0.32 + peel * 0.25), 1.1, 6.8);

    // Warm sunlit golden sandstone shift on wave peel & cursor-disturbed grains
    vec3 warmGoldSand = vec3(0.96, 0.84, 0.58);
    vColor = mix(col, warmGoldSand, clamp(heat * 0.72 + peel * 0.45, 0.0, 0.85));
    vAlpha = smoothstep(0.0, 0.35, sandAppear) * 0.94;
  }
`;

const ALIGNED_PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float grainEdge = smoothstep(0.5, 0.16, d);
    float matteShade = 0.9 + 0.14 * (1.0 - uv.y * 1.1);
    gl_FragColor = vec4(vColor * matteShade, grainEdge * vAlpha * uOpacity);
  }
`;

const CRYSTAL_3D_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec2 p = (uv - 0.5) * 2.0;
    float r2 = clamp(dot(p, p), 0.0, 1.0);
    float zCurve = sqrt(max(0.0, 1.0 - r2)) * 0.44;
    vec3 displaced = position + vec3(0.0, 0.0, zCurve);

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vec3 nObj = normalize(vec3(p.x * 0.68, p.y * 0.68, 1.0));
    vNormal = normalize(normalMatrix * nObj);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CRYSTAL_3D_FRAGMENT = /* glsl */ `
  uniform sampler2D uCrystalMap;
  uniform vec2 uParallax;
  uniform vec2 uCursorLocal;
  uniform float uHover;
  uniform float uTime;
  uniform vec3 uRimColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float innerMask = smoothstep(0.76, 0.36, length(p * vec2(1.12, 1.04)));

    vec2 toCursor = vUv - (uCursorLocal * 0.5 + 0.5);
    float cDist = length(toCursor);
    float ripple = sin(cDist * 20.0 - uTime * 3.0) * exp(-cDist * 5.2) * uHover * 0.0055;
    vec2 magnify = -toCursor * exp(-cDist * 3.6) * uHover * 0.018;

    vec2 warpedUv = clamp(
      vUv + (uParallax * 0.022 + magnify + ripple) * innerMask,
      0.002,
      0.998
    );

    float silAlpha = texture2D(uCrystalMap, vUv).a;
    if (silAlpha < 0.02) discard;

    vec3 col = texture2D(uCrystalMap, warpedUv).rgb;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(0.62 + uParallax.x * 0.35, 0.72 + uParallax.y * 0.25, 0.68));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 40.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    float sheenBand = pow(
      max(0.0, 1.0 - abs((vUv.x * 1.1 + vUv.y * 0.85) - (1.02 + uParallax.x * 0.3))),
      7.0
    );

    col += uRimColor * (fresnel * 0.2 + sheenBand * (0.09 + uHover * 0.14));
    col += vec3(1.0, 0.96, 0.88) * spec * (0.16 + uHover * 0.22);

    gl_FragColor = vec4(col, silAlpha * uOpacity);
  }
`;

const CAUSTIC_FLOOR_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(vec2(p.x * 0.95, p.y * 1.45));
    if (r > 1.0) discard;

    float w1 = sin(p.x * 7.5 + uTime * 0.75) * cos(p.y * 10.0 - uTime * 0.55);
    float w2 = sin((p.x * 0.7 - p.y * 1.4) * 11.0 + uTime * 0.95);
    float ribbon = pow(clamp(0.5 + 0.5 * (w1 * 0.55 + w2 * 0.45), 0.0, 1.0), 3.2);

    float mask = exp(-r * r * 4.2);
    float alpha = mask * (0.12 + ribbon * 0.44) * uOpacity;
    gl_FragColor = vec4(uColor * (0.9 + ribbon * 0.48), alpha);
  }
`;

const DUST_RIBBON_FRAGMENT = /* glsl */ `
  uniform sampler2D uTrailMap;
  uniform sampler2D uCollageMap;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uSandColor;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uOpacity < 0.01) discard;

    vec2 q = vec2(
      fbm(vUv * 4.5 + vec2(uTime * 0.14, -uTime * 0.09)),
      fbm(vUv * 4.5 + vec2(-uTime * 0.11, uTime * 0.13) + vec2(5.2, 1.3))
    );
    vec2 r = vec2(
      fbm(vUv * 7.5 + q * 2.2 + vec2(1.7, 9.2)),
      fbm(vUv * 7.5 + q * 2.2 + vec2(8.3, 2.8))
    );

    vec2 warpedUv = clamp(vUv + (r - 0.5) * 0.11, 0.002, 0.998);
    float trail = texture2D(uTrailMap, warpedUv).r;
    if (trail < 0.025) discard;

    float fineGrain = noise(vUv * 185.0 + q * 14.0);
    float shimmerMotes = pow(noise(vUv * 260.0 - vec2(uTime * 0.4, uTime * 0.2)), 8.0);

    float revealMask = smoothstep(0.28, 0.62, trail);
    float ribbonRim = smoothstep(0.04, 0.34, trail) * (1.0 - smoothstep(0.36, 0.72, trail));
    float wisp = fbm(vUv * 11.0 + q * 3.0);

    vec3 photo = texture2D(uCollageMap, vUv).rgb * 0.92;
    vec3 smokySand = uSandColor * (0.58 + wisp * 0.55 + fineGrain * 0.28);
    vec3 highlightSand = mix(smokySand, vec3(0.95, 0.84, 0.62), shimmerMotes * 1.4);

    vec3 finalCol = mix(highlightSand, photo, revealMask);
    finalCol += uSandColor * ribbonRim * (0.28 + wisp * 0.35);

    float finalAlpha = clamp(max(revealMask * 0.95, ribbonRim * (0.68 + wisp * 0.38)), 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(finalCol, finalAlpha);
  }
`;

const GATEWAY_VORTEX_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uReveal; // 0.0 = closed smoky golden spiral, 1.0 = circular iris opened to reveal monuments inside
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float a = atan(p.y, p.x);
    // Swirl turns faster and opens smoothly from the center like a sacred circular iris as user scrolls!
    float spiralCoord = a * 2.0 + r * 8.5 - uTime * 0.95 - uReveal * 5.2;
    float swirl = sin(spiralCoord) * 0.5 + 0.5;
    float n = noise(vec2(cos(a) * r * 5.0 + uTime * 0.18, sin(a) * r * 5.0 - uTime * 0.14));
    float mist = exp(-r * r * 2.4);

    // Circular iris aperture parting gently from the center to unveil Angkor Wat deep inside
    float holeRadius = smoothstep(0.04, 0.92, uReveal) * 1.18;
    float organicEdge = (n - 0.5) * 0.14 + (swirl - 0.5) * 0.08;
    float irisMask = smoothstep(holeRadius - 0.18, holeRadius + 0.16, r + organicEdge);
    float irisRim = smoothstep(0.24, 0.0, abs((r + organicEdge) - holeRadius)) * smoothstep(0.03, 0.25, uReveal) * (1.0 - smoothstep(0.8, 1.0, uReveal));

    vec3 outerShadow = vec3(0.18, 0.14, 0.09);
    vec3 warmGold = vec3(0.78, 0.64, 0.41);
    vec3 rimGlow = vec3(0.96, 0.82, 0.54);
    vec3 col = mix(outerShadow, warmGold, mist * (0.48 + swirl * 0.28 + n * 0.24));
    col = mix(col, rimGlow, irisRim * 0.65);

    float alpha = (smoothstep(1.0, 0.15, r) * 0.95 * irisMask + irisRim * 0.45) * (1.0 - smoothstep(0.84, 1.0, uReveal)) * uOpacity;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export default function UnifiedSceneCanvas({
  sectionIndex,
  monumentIndex,
  isLoaded,
  detailOpen,
  sandPhase,
  mandalaProgress,
  onUserSandInteract,
  onCrystalClick,
  onCrystalHoverChange,
  onSceneReady,
}: UnifiedSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef(sectionIndex);
  const prevSectionRef = useRef<number>(sectionIndex);
  const monumentRef = useRef(monumentIndex);
  const sandPhaseRef = useRef(sandPhase);
  const mandalaProgressRef = useRef(mandalaProgress);
  const detailRef = useRef(detailOpen);
  const onCrystalClickRef = useRef(onCrystalClick);
  const onCrystalHoverRef = useRef(onCrystalHoverChange);
  const onUserSandInteractRef = useRef(onUserSandInteract);

  useEffect(() => {
    onCrystalClickRef.current = onCrystalClick;
  }, [onCrystalClick]);
  useEffect(() => {
    onCrystalHoverRef.current = onCrystalHoverChange;
  }, [onCrystalHoverChange]);
  useEffect(() => {
    onUserSandInteractRef.current = onUserSandInteract;
  }, [onUserSandInteract]);
  useEffect(() => {
    detailRef.current = detailOpen;
  }, [detailOpen]);
  useEffect(() => {
    mandalaProgressRef.current = mandalaProgress;
  }, [mandalaProgress]);

  const controllerRef = useRef<{
    transitionToSection: (idx: number) => void;
    selectMonument: (mIdx: number) => void;
    applyWaveTarget: (phase: SandPhase) => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      120
    );
    camera.position.set(0, 0, 6.2);

    const ambient = new THREE.AmbientLight(0xdcc9a8, 0.92);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfbe0a6, 2.2);
    keyLight.position.set(5.5, 6.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xe4b96c, 15, 28, 1.4);
    rimLight.position.set(2.0, 2.4, 4.2);
    scene.add(rimLight);

    const texLoader = new THREE.TextureLoader();
    const sandstonePbrTex = texLoader.load("/assets/monuments/sandstone-pbr.jpg");
    sandstonePbrTex.colorSpace = THREE.SRGBColorSpace;

    // =========================================================================
    // 0. GPU GLSL SILKY SANDSTONE-DUST RIBBON REVEAL PLANE (Sections 1 & 2)
    // =========================================================================
    const trailCanvas = document.createElement("canvas");
    trailCanvas.width = 512;
    trailCanvas.height = 288;
    const trailCtx = trailCanvas.getContext("2d");
    if (trailCtx) {
      trailCtx.fillStyle = "#000000";
      trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
    }
    const trailTex = new THREE.CanvasTexture(trailCanvas);
    trailTex.minFilter = THREE.LinearFilter;
    trailTex.magFilter = THREE.LinearFilter;

    const awCollageTex = texLoader.load("/assets/reveal/angkor-collage.jpg");
    awCollageTex.colorSpace = THREE.SRGBColorSpace;
    const bayonCollageTex = texLoader.load("/assets/reveal/bayon-collage.jpg");
    bayonCollageTex.colorSpace = THREE.SRGBColorSpace;

    const dustUniforms = {
      uTrailMap: { value: trailTex },
      uCollageMap: { value: awCollageTex },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uSandColor: { value: new THREE.Color(0xc9a56b) },
    };
    const dustRevealPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(15.2, 8.6),
      new THREE.ShaderMaterial({
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: DUST_RIBBON_FRAGMENT,
        uniforms: dustUniforms,
        transparent: true,
        depthWrite: false,
      })
    );
    dustRevealPlane.position.z = -3.8;
    dustRevealPlane.visible = false;
    scene.add(dustRevealPlane);

    // =========================================================================
    // 1. EXACT PIXEL-ALIGNED 88,000 GPU SANDSTONE PARTICLE SYSTEM
    //    (Synchronized 1:1 to Hero Sovereign, Angkor Wat, Bayon Temple, and Koh Ker!)
    // =========================================================================
    const pGeo = new THREE.BufferGeometry();
    const zeroPos = new Float32Array(SCULPT_PARTICLE_COUNT * 3);
    const zeroCol = new Float32Array(SCULPT_PARTICLE_COUNT * 3);
    const zeroUv = new Float32Array(SCULPT_PARTICLE_COUNT * 2);
    const initSizes = new Float32Array(SCULPT_PARTICLE_COUNT).fill(1);
    const seeds = new Float32Array(SCULPT_PARTICLE_COUNT * 3);
    for (let i = 0; i < SCULPT_PARTICLE_COUNT * 3; i++) seeds[i] = Math.random();

    pGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(zeroPos), 3));
    pGeo.setAttribute("aPosB", new THREE.BufferAttribute(new Float32Array(zeroPos), 3));
    pGeo.setAttribute("aColorA", new THREE.BufferAttribute(new Float32Array(zeroCol), 3));
    pGeo.setAttribute("aColorB", new THREE.BufferAttribute(new Float32Array(zeroCol), 3));
    pGeo.setAttribute("aUvA", new THREE.BufferAttribute(new Float32Array(zeroUv), 2));
    pGeo.setAttribute("aUvB", new THREE.BufferAttribute(new Float32Array(zeroUv), 2));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(initSizes, 1));
    pGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));

    const pUniforms = {
      uTime: { value: 0 },
      uWave: { value: 0 }, // 0 = 100% solid 3D shown (particles invisible!), 1 = 100% living interactive sand
      uMorph: { value: 0 },
      uMouse3D: { value: new THREE.Vector3(0, 0, 0) },
      uMouseVel: { value: new THREE.Vector3(0, 0, 0) },
      uHoverStrength: { value: 0 },
      uInteractionRadius: { value: 0.84 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uPointScale: { value: 1.56 },
      uOpacity: { value: 1 },
    };

    const pMat = new THREE.ShaderMaterial({
      vertexShader: ALIGNED_PARTICLE_VERTEX,
      fragmentShader: ALIGNED_PARTICLE_FRAGMENT,
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const particlePoints = new THREE.Points(pGeo, pMat);
    particlePoints.frustumCulled = false;
    particlePoints.renderOrder = 4;

    const alignedClouds: Record<string, AlignedParticleCloud | null> = {
      hero: null,
      "mon-0": null,
      "mon-1": null,
      "mon-2": null,
    };
    let activeCloudKey = "";
    let activeMorphTween: gsap.core.Tween | null = null;
    let activeWaveTween: gsap.core.Tween | null = null;

    const setCloudImmediate = (cloud: AlignedParticleCloud) => {
      const posA = pGeo.attributes.position as THREE.BufferAttribute;
      const posB = pGeo.attributes.aPosB as THREE.BufferAttribute;
      const colA = pGeo.attributes.aColorA as THREE.BufferAttribute;
      const colB = pGeo.attributes.aColorB as THREE.BufferAttribute;
      const uvA = pGeo.attributes.aUvA as THREE.BufferAttribute;
      const uvB = pGeo.attributes.aUvB as THREE.BufferAttribute;
      const sz = pGeo.attributes.aSize as THREE.BufferAttribute;

      (posA.array as Float32Array).set(cloud.positions);
      (posB.array as Float32Array).set(cloud.positions);
      (colA.array as Float32Array).set(cloud.colors);
      (colB.array as Float32Array).set(cloud.colors);
      (uvA.array as Float32Array).set(cloud.uvs);
      (uvB.array as Float32Array).set(cloud.uvs);
      (sz.array as Float32Array).set(cloud.sizes);

      posA.needsUpdate = posB.needsUpdate = colA.needsUpdate = colB.needsUpdate = true;
      uvA.needsUpdate = uvB.needsUpdate = sz.needsUpdate = true;
      pUniforms.uMorph.value = 0;
    };

    const morphToCloud = (target: AlignedParticleCloud, duration = 1.35) => {
      if (activeMorphTween) activeMorphTween.kill();

      const posA = pGeo.attributes.position as THREE.BufferAttribute;
      const posB = pGeo.attributes.aPosB as THREE.BufferAttribute;
      const colA = pGeo.attributes.aColorA as THREE.BufferAttribute;
      const colB = pGeo.attributes.aColorB as THREE.BufferAttribute;
      const uvA = pGeo.attributes.aUvA as THREE.BufferAttribute;
      const uvB = pGeo.attributes.aUvB as THREE.BufferAttribute;
      const sz = pGeo.attributes.aSize as THREE.BufferAttribute;

      const curM = pUniforms.uMorph.value;
      const aP = posA.array as Float32Array;
      const bP = posB.array as Float32Array;
      const aC = colA.array as Float32Array;
      const bC = colB.array as Float32Array;
      const aU = uvA.array as Float32Array;
      const bU = uvB.array as Float32Array;

      for (let i = 0; i < aP.length; i++) {
        aP[i] = aP[i] + (bP[i] - aP[i]) * curM;
        aC[i] = aC[i] + (bC[i] - aC[i]) * curM;
      }
      for (let i = 0; i < aU.length; i++) {
        aU[i] = aU[i] + (bU[i] - aU[i]) * curM;
      }

      bP.set(target.positions);
      bC.set(target.colors);
      bU.set(target.uvs);
      (sz.array as Float32Array).set(target.sizes);

      posA.needsUpdate = posB.needsUpdate = colA.needsUpdate = colB.needsUpdate = true;
      uvA.needsUpdate = uvB.needsUpdate = sz.needsUpdate = true;
      pUniforms.uMorph.value = 0;

      activeMorphTween = gsap.to(pUniforms.uMorph, {
        value: 1,
        duration,
        ease: "power3.inOut",
      });
    };

    // =========================================================================
    // 2. REAL 3D ANGKOR TEMPLE HALL + HERO 3D SCULPTED SOVEREIGN STATUE
    // =========================================================================
    const templeHall = createAngkorTempleHall(sandstonePbrTex);
    scene.add(templeHall.group);

    const heroGroup = new THREE.Group();
    let resolveHeroColor!: () => void;
    let resolveHeroDepth!: () => void;
    const heroColorReady = new Promise<void>((res) => {
      resolveHeroColor = res;
    });
    const heroDepthReady = new Promise<void>((res) => {
      resolveHeroDepth = res;
    });

    const sovTex = texLoader.load("/assets/hero/sovereign-sculpt.png", () => resolveHeroColor(), undefined, () => resolveHeroColor());
    sovTex.colorSpace = THREE.SRGBColorSpace;
    const sovDepthTex = texLoader.load("/assets/hero/sovereign-depth.png", () => resolveHeroDepth(), undefined, () => resolveHeroDepth());

    const heroUniforms = {
      uMap: { value: sovTex },
      uDepthMap: { value: sovDepthTex },
      uDepthScale: { value: 0.6 },
      uOpacity: { value: 1 },
      uWave: { value: 0 },
      uTime: { value: 0 },
    };

    const heroMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.45, 4.08, 128, 128),
      new THREE.ShaderMaterial({
        vertexShader: SCULPT_WAVE_VERTEX,
        fragmentShader: SCULPT_WAVE_FRAGMENT,
        uniforms: heroUniforms,
        transparent: true,
        depthWrite: false,
      })
    );
    heroMesh.position.set(0, -0.56, 0);
    heroGroup.add(heroMesh);
    heroGroup.add(particlePoints); // Parented directly to heroGroup initially so 3D tilt aligns 100%!
    scene.add(heroGroup);

    // =========================================================================
    // 3. PHOTOREALISTIC 3D OPTICAL QUARTZ CRYSTALS (Angkor Wat & The Bayon)
    // =========================================================================
    const awCrystalTex = texLoader.load("/assets/crystals/angkor-wat-crystal.png");
    awCrystalTex.colorSpace = THREE.SRGBColorSpace;
    const bayonCrystalTex = texLoader.load("/assets/crystals/bayon-crystal.png");
    bayonCrystalTex.colorSpace = THREE.SRGBColorSpace;

    const createPhotorealCrystal = (
      variant: "angkor-wat" | "bayon",
      crystalTex: THREE.Texture,
      width: number,
      height: number,
      rimHex: number
    ) => {
      const group = new THREE.Group();
      const uniforms = {
        uCrystalMap: { value: crystalTex },
        uParallax: { value: new THREE.Vector2(0, 0) },
        uCursorLocal: { value: new THREE.Vector2(0, 0) },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uRimColor: { value: new THREE.Color(rimHex) },
        uOpacity: { value: 0 },
      };

      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height, 48, 56),
        new THREE.ShaderMaterial({
          vertexShader: CRYSTAL_3D_VERTEX,
          fragmentShader: CRYSTAL_3D_FRAGMENT,
          uniforms,
          transparent: true,
          depthWrite: false,
        })
      );
      mesh.userData.realmId = variant;
      group.add(mesh);

      const causticUniforms = {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(rimHex) },
        uOpacity: { value: 0 },
      };
      const causticPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 1.35),
        new THREE.ShaderMaterial({
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: CAUSTIC_FLOOR_FRAGMENT,
          uniforms: causticUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      causticPlane.rotation.x = -Math.PI * 0.42;
      causticPlane.position.y = -height * 0.54;
      group.add(causticPlane);

      group.visible = false;
      scene.add(group);
      return { group, mesh, uniforms, causticUniforms };
    };

    const awCrystal = createPhotorealCrystal("angkor-wat", awCrystalTex, 2.75, 3.42, 0xe7c27d);
    const bayonCrystal = createPhotorealCrystal("bayon", bayonCrystalTex, 2.28, 3.76, 0xd4cb99);

    // =========================================================================
    // 4. CARVED STONE MANDALA GATEWAY (6 Rotating Carved Rings + Archway)
    // =========================================================================
    const gatewayGroup = new THREE.Group();
    const ringConfigs = [
      { file: "/assets/gateway/ring-0.png", z: 1.1, scale: 4.45, speed: 0.032 },
      { file: "/assets/gateway/ring-1.png", z: 0.35, scale: 4.82, speed: -0.05 },
      { file: "/assets/gateway/ring-2.png", z: -0.4, scale: 4.85, speed: 0.072 },
      { file: "/assets/gateway/ring-3.png", z: -1.15, scale: 4.78, speed: -0.098 },
      { file: "/assets/gateway/ring-4.png", z: -1.9, scale: 4.72, speed: 0.128 },
      { file: "/assets/gateway/ring-5.png", z: -2.65, scale: 4.65, speed: -0.16 },
    ];

    const gatewayRings: {
      group: THREE.Group;
      mats: (THREE.Material & { opacity: number })[];
      speed: number;
      baseZ: number;
      idleAngle: number;
      dir: number;
    }[] = [];

    ringConfigs.forEach((cfg, idx) => {
      const ringTex = texLoader.load(cfg.file);
      ringTex.colorSpace = THREE.SRGBColorSpace;
      const rGroup = new THREE.Group();

      const frontMat = new THREE.MeshStandardMaterial({
        map: ringTex,
        bumpMap: ringTex,
        bumpScale: 0.14,
        roughness: 0.68,
        metalness: 0.22,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(cfg.scale, cfg.scale), frontMat);
      rGroup.add(frontPlane);

      const depthMat = new THREE.MeshBasicMaterial({
        map: ringTex,
        color: 0x221911,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const depthPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(cfg.scale * 1.01, cfg.scale * 1.01),
        depthMat
      );
      depthPlane.position.z = -0.12;
      rGroup.add(depthPlane);

      rGroup.position.z = cfg.z;
      gatewayGroup.add(rGroup);
      gatewayRings.push({
        group: rGroup,
        mats: [frontMat, depthMat],
        speed: cfg.speed,
        baseZ: cfg.z,
        idleAngle: 0,
        dir: idx % 2 === 0 ? 1 : -1,
      });
    });

    const outerArchTex = texLoader.load("/assets/gateway/outer-arch-frame.png");
    outerArchTex.colorSpace = THREE.SRGBColorSpace;
    const outerArchMat = new THREE.MeshBasicMaterial({
      map: outerArchTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const outerArchPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.3, 4.68), outerArchMat);
    outerArchPlane.position.z = 1.65;
    gatewayGroup.add(outerArchPlane);

    const vortexUniforms = { uTime: { value: 0 }, uOpacity: { value: 0 }, uReveal: { value: 0 } };
    const vortexPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 3.3),
      new THREE.ShaderMaterial({
        uniforms: vortexUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: GATEWAY_VORTEX_FRAGMENT,
      })
    );
    vortexPlane.position.z = -3.35;
    gatewayGroup.add(vortexPlane);

    gatewayGroup.visible = false;
    scene.add(gatewayGroup);

    // =========================================================================
    // 5. PHOTOREALISTIC CARVED STONE MONUMENTS (01 Angkor Wat, 02 Bayon, 03 Koh Ker)
    // =========================================================================
    const monumentsGroup = new THREE.Group();
    const awSculptTex = texLoader.load("/assets/monuments/angkor-wat-sculpt.png");
    awSculptTex.colorSpace = THREE.SRGBColorSpace;
    const bayonSculptTex = texLoader.load("/assets/monuments/bayon-sculpt.png");
    bayonSculptTex.colorSpace = THREE.SRGBColorSpace;
    const kohKerSculptTex = texLoader.load("/assets/monuments/koh-ker-sculpt.png");
    kohKerSculptTex.colorSpace = THREE.SRGBColorSpace;

    const createSculptPlane = (
      tex: THREE.Texture,
      w: number,
      h: number,
      yPos: number,
      depthScale: number
    ) => {
      const uniforms = {
        uMap: { value: tex },
        uDepthMap: { value: tex },
        uDepthScale: { value: depthScale },
        uOpacity: { value: 0 },
        uWave: { value: 0 },
        uTime: { value: 0 },
      };
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h, 96, 64),
        new THREE.ShaderMaterial({
          vertexShader: SCULPT_WAVE_VERTEX,
          fragmentShader: SCULPT_WAVE_FRAGMENT,
          uniforms,
          transparent: true,
          depthWrite: false,
        })
      );
      mesh.position.set(0, yPos, 0);
      mesh.visible = false;
      monumentsGroup.add(mesh);
      return { mesh, uniforms };
    };

    const monPlanes = [
      createSculptPlane(awSculptTex, 7.65, 4.18, 0.08, 0.34), // 01 Angkor Wat
      createSculptPlane(bayonSculptTex, 7.55, 4.28, 0.14, 0.36), // 02 Bayon Temple
      createSculptPlane(kohKerSculptTex, 7.45, 4.32, 0.14, 0.36), // 03 Koh Ker (Prasat Thom)
    ];

    monumentsGroup.visible = false;
    scene.add(monumentsGroup);

    // Wait for BOTH Hero GPU textures AND all 4 pixel-aligned sculpture particle clouds before signaling sceneReady!
    Promise.all([
      heroColorReady,
      heroDepthReady,
      sampleSculptureToParticles({
        imageUrl: "/assets/hero/sovereign-sculpt.png",
        depthUrl: "/assets/hero/sovereign-depth.png",
        planeW: 4.45,
        planeH: 4.08,
        offsetY: -0.56,
        depthScale: 0.6,
        seed: 802,
      }),
      sampleSculptureToParticles({
        imageUrl: "/assets/monuments/angkor-wat-sculpt.png",
        planeW: 7.65,
        planeH: 4.18,
        offsetY: 0.08,
        depthScale: 0.34,
        seed: 1113,
      }),
      sampleSculptureToParticles({
        imageUrl: "/assets/monuments/bayon-sculpt.png",
        planeW: 7.55,
        planeH: 4.28,
        offsetY: 0.14,
        depthScale: 0.36,
        seed: 1181,
      }),
      sampleSculptureToParticles({
        imageUrl: "/assets/monuments/koh-ker-sculpt.png",
        planeW: 7.45,
        planeH: 4.32,
        offsetY: 0.14,
        depthScale: 0.36,
        seed: 928,
      }),
    ]).then(([, , heroC, awC, bayonC, kohKerC]) => {
      alignedClouds.hero = heroC;
      alignedClouds["mon-0"] = awC;
      alignedClouds["mon-1"] = bayonC;
      alignedClouds["mon-2"] = kohKerC;

      if (sectionRef.current === 0) {
        activeCloudKey = "hero";
        setCloudImmediate(heroC);
      } else if (sectionRef.current === 4) {
        const key = `mon-${monumentRef.current}`;
        activeCloudKey = key;
        const c = alignedClouds[key];
        if (c) setCloudImmediate(c);
      }
      // Pre-warm shaders & first WebGL frame while loader is still opaque so zero flicker appears on fade-out!
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      onSceneReady?.();
    });

    // Synchronized wave controller keeping 3D sculpture mesh + 88,000 particles locked millimeter-for-millimeter!
    const waveDriver = { value: 0 };
    const syncWaveValue = (val: number) => {
      pUniforms.uWave.value = val;
      heroUniforms.uWave.value = val;
      monPlanes.forEach((p) => {
        p.uniforms.uWave.value = val;
      });
    };

    const applyWaveTarget = (phase: SandPhase) => {
      sandPhaseRef.current = phase;
      const target = phase === "dissolving" || phase === "particles" ? 1 : 0;
      const dur = phase === "dissolving" ? 2.25 : phase === "reforming" ? 2.15 : 0.4;
      if (activeWaveTween) activeWaveTween.kill();
      activeWaveTween = gsap.to(waveDriver, {
        value: target,
        duration: dur,
        ease: "power2.inOut",
        onUpdate: () => syncWaveValue(waveDriver.value),
      });
    };

    const setGatewayOpacity = (val: number) => {
      gatewayGroup.visible = val > 0.01;
      gatewayRings.forEach(({ mats }) => {
        mats[0].opacity = val;
        mats[1].opacity = val * 0.85;
      });
      outerArchMat.opacity = val * 0.98;
      vortexUniforms.uOpacity.value = val;
    };

    const getResponsiveZ = (baseZ: number) => {
      const aspect = camera.aspect || 1.6;
      if (aspect < 0.85) {
        // Portrait phones: zoom out cleanly so crystals, mandala rings & 16:9 monuments never crop horizontally!
        return baseZ * Math.max(1.0, (1.42 / Math.max(0.46, aspect)) * 0.72);
      }
      const narrowBoost = aspect < 1.55 ? (1.55 / Math.max(0.85, aspect)) * 0.92 : 1.0;
      return baseZ * Math.max(1.0, narrowBoost);
    };
    const isPortraitViewport = () => (camera.aspect || 1.6) < 0.85;

    const hallAnim = { opacity: 1 };
    const gatewayAnim = { opacity: 0, tunnelZ: 0 };

    const clearTrail = () => {
      if (!trailCtx) return;
      trailCtx.globalCompositeOperation = "source-over";
      trailCtx.fillStyle = "#000000";
      trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
      trailTex.needsUpdate = true;
    };

    // Monument switch: dissolve current monument into 88k sand particles -> morph smoothly -> solidify into new 3D monument!
    let monMorphTimeline: gsap.core.Timeline | null = null;
    const selectMonument = (mIdx: number, immediate = false) => {
      const prevIdx = monumentRef.current;
      monumentRef.current = mIdx;
      if (sectionRef.current !== 4) return;

      const targetKey = `mon-${mIdx}`;
      const targetCloud = alignedClouds[targetKey];

      if (immediate || prevIdx === mIdx || !targetCloud) {
        if (targetCloud && activeCloudKey !== targetKey) {
          activeCloudKey = targetKey;
          setCloudImmediate(targetCloud);
        }
        monPlanes.forEach((item, i) => {
          item.mesh.visible = i === mIdx;
          item.uniforms.uOpacity.value = i === mIdx ? 1 : 0;
        });
        waveDriver.value = 0;
        syncWaveValue(0);
        return;
      }

      if (monMorphTimeline) monMorphTimeline.kill();
      if (activeWaveTween) activeWaveTween.kill();

      activeCloudKey = targetKey;
      monMorphTimeline = gsap.timeline();

      // 1. Dissolve outgoing 3D monument swiftly into its 88k sand particles
      monMorphTimeline.to(waveDriver, {
        value: 1,
        duration: 0.6,
        ease: "power2.in",
        onUpdate: () => syncWaveValue(waveDriver.value),
      });

      // 2. Sweep & morph all 88,000 sand grains fluidly across 3D space into the new monument!
      monMorphTimeline.add(() => {
        morphToCloud(targetCloud, 1.35);
        monPlanes.forEach((item, i) => {
          item.mesh.visible = i === mIdx;
          item.uniforms.uOpacity.value = i === mIdx ? 1 : 0;
        });
      });

      // 3. Re-crystallize smoothly into the crisp sculpted 3D new monument!
      monMorphTimeline.to(
        waveDriver,
        {
          value: 0,
          duration: 1.15,
          ease: "power2.out",
          onUpdate: () => syncWaveValue(waveDriver.value),
        },
        "+=1.1"
      );
    };

    const transitionToSection = (idx: number) => {
      const prevIdx = sectionRef.current;
      sectionRef.current = idx;
      clearTrail();
      if (monMorphTimeline) monMorphTimeline.kill();
      if (activeWaveTween) activeWaveTween.kill();

      // Reset wave cleanly to 0 (solid 3D first!) on entering Hero or Monuments
      waveDriver.value = 0;
      syncWaveValue(0);

      // Ensure camera roll smoothly returns to level outside the Mandala spiral
      if (idx !== 3) {
        gsap.to(camera.rotation, { z: 0, duration: 0.9, ease: "power2.out" });
      }

      if (idx === 1 || idx === 2) {
        dustRevealPlane.visible = true;
        dustUniforms.uCollageMap.value = idx === 1 ? awCollageTex : bayonCollageTex;
        dustUniforms.uSandColor.value.set(idx === 1 ? 0xc9a56b : 0xaab48c);
        gsap.to(dustUniforms.uOpacity, { value: 1, duration: 0.8 });
      } else {
        gsap.to(dustUniforms.uOpacity, {
          value: 0,
          duration: 0.5,
          onComplete: () => {
            if (sectionRef.current !== 1 && sectionRef.current !== 2) {
              dustRevealPlane.visible = false;
            }
          },
        });
      }

      if (idx === 0) {
        // Parent particle cloud directly to heroGroup so it shares exact 3D Hero parallax!
        heroGroup.add(particlePoints);
        particlePoints.visible = true;
        pUniforms.uOpacity.value = 1;
        pUniforms.uInteractionRadius.value = 0.92;
        if (alignedClouds.hero && activeCloudKey !== "hero") {
          activeCloudKey = "hero";
          setCloudImmediate(alignedClouds.hero);
        }

        heroGroup.visible = true;
        gsap.to(camera.position, { x: 0, y: 0, z: getResponsiveZ(6.2), duration: 1.35, ease: "power3.inOut" });
        gsap.to(heroUniforms.uOpacity, { value: 1, duration: 1.0, ease: "power2.out" });
        gsap.to(heroGroup.scale, { x: 1, y: 1, z: 1, duration: 1.25, ease: "power3.out" });
        gsap.to(hallAnim, {
          opacity: 1,
          duration: 1.0,
          onUpdate: () => templeHall.setOpacity(hallAnim.opacity),
        });
      } else {
        gsap.to(heroGroup.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 0.9, ease: "power3.inOut" });
        gsap.to(heroUniforms.uOpacity, {
          value: 0,
          duration: 0.75,
          onComplete: () => {
            if (sectionRef.current !== 0) heroGroup.visible = false;
          },
        });
        gsap.to(hallAnim, {
          opacity: 0,
          duration: 0.7,
          onUpdate: () => templeHall.setOpacity(hallAnim.opacity),
        });
      }

      if (idx !== 0 && idx !== 4) {
        particlePoints.visible = false;
      }

      if (idx === 1) {
        awCrystal.group.visible = true;
        const crystalY = isPortraitViewport() ? 0.92 : 0.08;
        gsap.to(camera.position, { x: 0, y: 0, z: getResponsiveZ(6.3), duration: 1.4, ease: "power3.inOut" });
        gsap.fromTo(
          awCrystal.group.position,
          { x: 0.35, y: crystalY - 0.8, z: -1.6 },
          { x: 0, y: crystalY, z: 0, duration: 1.4, ease: "power3.out" }
        );
        gsap.to(awCrystal.uniforms.uOpacity, { value: 1, duration: 1.05, ease: "power2.out" });
        gsap.to(awCrystal.causticUniforms.uOpacity, { value: 1, duration: 1.3 });
      } else {
        gsap.to(awCrystal.group.position, {
          x: idx > 1 ? -3.2 : 0.35,
          y: idx > 1 ? 0.9 : -1.2,
          z: -2.2,
          duration: 1.0,
          ease: "power3.inOut",
        });
        gsap.to(awCrystal.uniforms.uOpacity, {
          value: 0,
          duration: 0.75,
          onComplete: () => {
            if (sectionRef.current !== 1) awCrystal.group.visible = false;
          },
        });
        gsap.to(awCrystal.causticUniforms.uOpacity, { value: 0, duration: 0.6 });
      }

      if (idx === 2) {
        bayonCrystal.group.visible = true;
        const crystalY = isPortraitViewport() ? 0.92 : 0.08;
        gsap.to(camera.position, { x: 0, y: 0, z: getResponsiveZ(6.4), duration: 1.4, ease: "power3.inOut" });
        gsap.fromTo(
          bayonCrystal.group.position,
          { x: 2.8, y: crystalY - 0.75, z: -1.6 },
          { x: 0, y: crystalY, z: 0, duration: 1.4, ease: "power3.out" }
        );
        gsap.to(bayonCrystal.uniforms.uOpacity, { value: 1, duration: 1.05, ease: "power2.out" });
        gsap.to(bayonCrystal.causticUniforms.uOpacity, { value: 1, duration: 1.3 });
      } else {
        gsap.to(bayonCrystal.group.position, {
          x: idx > 2 ? 0 : 3.2,
          y: idx > 2 ? 0.3 : -1.0,
          z: idx > 2 ? 2.2 : -2.2,
          duration: 1.0,
          ease: "power3.inOut",
        });
        gsap.to(bayonCrystal.uniforms.uOpacity, {
          value: 0,
          duration: 0.75,
          onComplete: () => {
            if (sectionRef.current !== 2) bayonCrystal.group.visible = false;
          },
        });
        gsap.to(bayonCrystal.causticUniforms.uOpacity, { value: 0, duration: 0.6 });
      }

      if (idx === 3) {
        const fromMonuments = prevIdx === 4;
        // Start smoothMandala cleanly at 0 (from Bayon) or 0.78 (reversing out of Monuments)
        smoothMandala = fromMonuments ? 0.78 : 0.0;
        gsap.to(camera.position, {
          x: 0,
          y: fromMonuments ? 0.16 : 0,
          z: getResponsiveZ(7.6),
          duration: 1.5,
          ease: "power3.inOut",
        });
        gsap.fromTo(
          gatewayAnim,
          { tunnelZ: fromMonuments ? 0.2 : -2.6 },
          {
            tunnelZ: 0.0,
            duration: 1.55,
            ease: "power3.out",
          }
        );
        gsap.to(gatewayAnim, {
          opacity: 1,
          duration: 1.05,
          ease: "power2.out",
          onUpdate: () => setGatewayOpacity(gatewayAnim.opacity),
        });
      } else {
        const exitingForwardFromGateway = prevIdx === 3 && idx === 4;
        gsap.to(gatewayAnim, {
          tunnelZ: idx > 3 ? 6.2 : -3.8,
          opacity: 0,
          duration: exitingForwardFromGateway ? 0.85 : 1.05,
          ease: "power2.out",
          onUpdate: () => {
            if (!exitingForwardFromGateway) {
              gatewayGroup.position.z = gatewayAnim.tunnelZ;
            }
            setGatewayOpacity(gatewayAnim.opacity);
          },
        });
      }

      if (idx === 4) {
        // Parent particle cloud directly to monumentsGroup so 3D tilt aligns 100%!
        monumentsGroup.add(particlePoints);
        particlePoints.visible = true;
        pUniforms.uOpacity.value = 1;
        pUniforms.uInteractionRadius.value = 1.15;

        monumentsGroup.visible = true;
        const monY = isPortraitViewport() ? 0.72 : 0;
        gsap.to(monumentsGroup.position, { x: 0, y: monY, z: 0, duration: 0.9, ease: "power2.out" });
        gsap.to(monumentsGroup.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: "power2.out" });
        gsap.to(monumentsGroup.rotation, { z: 0, duration: 0.9, ease: "power2.out" });
        gsap.to(camera.position, { x: 0, y: 0.25, z: getResponsiveZ(7.4), duration: 1.1, ease: "power2.out" });
        selectMonument(monumentRef.current, true);
      } else if (idx !== 3) {
        monPlanes.forEach((item) => {
          gsap.to(item.uniforms.uOpacity, {
            value: 0,
            duration: 0.6,
            onComplete: () => {
              if (sectionRef.current !== 4 && sectionRef.current !== 3) {
                item.mesh.visible = false;
                monumentsGroup.visible = false;
              }
            },
          });
        });
      }
    };

    controllerRef.current = {
      transitionToSection,
      selectMonument: (mIdx: number) => selectMonument(mIdx, false),
      applyWaveTarget,
    };

    // Pointer, Raycaster, 3D World Cursor Velocity & Sand Physics
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(0, 0);
    const targetMouse3D = new THREE.Vector3(0, 0, 0);
    const smoothMouse3D = new THREE.Vector3(0, 0, 0);
    const prevMouse3D = new THREE.Vector3(0, 0, 0);
    const smoothVel = new THREE.Vector3(0, 0, 0);
    const focalPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    let hoveredCrystal: "angkor-wat" | "bayon" | null = null;
    let pointerInside = false;
    let lastMoveTs = 0;
    let lastTrailX = -1;
    let lastTrailY = -1;

    const stampTrail = (normX: number, normY: number) => {
      if (!trailCtx || detailRef.current) return;
      if (sectionRef.current !== 1 && sectionRef.current !== 2) return;

      const tx = normX * trailCanvas.width;
      const ty = normY * trailCanvas.height;

      if (lastTrailX < 0) {
        lastTrailX = tx;
        lastTrailY = ty;
        return;
      }

      const dx = tx - lastTrailX;
      const dy = ty - lastTrailY;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.5) return;

      const steps = Math.min(8, Math.ceil(dist / 6));
      trailCtx.globalCompositeOperation = "lighter";

      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const cx = lastTrailX + dx * t;
        const cy = lastTrailY + dy * t;
        const r = 34 + Math.min(26, dist * 0.55);

        const grad = trailCtx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.55)");
        grad.addColorStop(0.55, "rgba(255, 255, 255, 0.22)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        trailCtx.fillStyle = grad;
        trailCtx.beginPath();
        trailCtx.arc(cx, cy, r, 0, Math.PI * 2);
        trailCtx.fill();
      }

      if (dist > 6) khmerAudio.playSandWhisper(Math.min(0.75, dist / 48));
      lastTrailX = tx;
      lastTrailY = ty;
      trailTex.needsUpdate = true;
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const normX = (clientX - rect.left) / rect.width;
      const normY = (clientY - rect.top) / rect.height;
      pointerNDC.x = normX * 2 - 1;
      pointerNDC.y = -(normY * 2 - 1);
      pointerInside = true;
      lastMoveTs = performance.now();

      raycaster.setFromCamera(pointerNDC, camera);
      raycaster.ray.intersectPlane(focalPlane, targetMouse3D);

      if (
        !detailRef.current &&
        (sectionRef.current === 0 || sectionRef.current === 4) &&
        pUniforms.uWave.value > 0.35
      ) {
        // Tell the breathing cycle that the user is actively sculpting/playing with sand so we extend it!
        onUserSandInteractRef.current?.();
      }

      if (normX >= 0 && normX <= 1 && normY >= 0 && normY <= 1) {
        stampTrail(normX, normY);
      }

      if (!detailRef.current && (sectionRef.current === 1 || sectionRef.current === 2)) {
        const activeMesh = sectionRef.current === 1 ? awCrystal.mesh : bayonCrystal.mesh;
        const hits = raycaster.intersectObject(activeMesh, false);
        const nowHovered =
          hits.length > 0 ? (activeMesh.userData.realmId as "angkor-wat" | "bayon") : null;
        if (nowHovered !== hoveredCrystal) {
          hoveredCrystal = nowHovered;
          onCrystalHoverRef.current?.(Boolean(nowHovered));
          if (nowHovered) khmerAudio.playHoverChime(1.15);
        }
      } else if (hoveredCrystal) {
        hoveredCrystal = null;
        onCrystalHoverRef.current?.(false);
      }
    };

    const onPointerMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);
    const onPointerLeave = () => {
      pointerInside = false;
      lastTrailX = -1;
      lastTrailY = -1;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (detailRef.current) return;
      updatePointer(e.clientX, e.clientY);
      if (hoveredCrystal) {
        khmerAudio.playCrystalEnter();
        onCrystalClickRef.current(hoveredCrystal);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown);

    let lastW = 0;
    let lastH = 0;
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      pUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
      const baseZs = [6.2, 6.3, 6.4, 7.6, 7.4];
      camera.position.z = getResponsiveZ(baseZs[sectionRef.current] ?? 6.2);
      if (sectionRef.current === 1) awCrystal.group.position.y = isPortraitViewport() ? 0.92 : 0.08;
      if (sectionRef.current === 2) bayonCrystal.group.position.y = isPortraitViewport() ? 0.92 : 0.08;
    };
    onResize();
    window.addEventListener("resize", onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    let smoothMandala = 0;

    const smoothstep = (e0: number, e1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pUniforms.uTime.value = elapsed;
      heroUniforms.uTime.value = elapsed;
      monPlanes.forEach((p) => {
        p.uniforms.uTime.value = elapsed;
      });

      // Smooth cursor physics & inertia for living sand scattering
      prevMouse3D.copy(smoothMouse3D);
      smoothMouse3D.lerp(targetMouse3D, 0.14);
      const rawVel = new THREE.Vector3().subVectors(smoothMouse3D, prevMouse3D);
      smoothVel.lerp(rawVel, 0.22);

      const idleMs = performance.now() - lastMoveTs;
      const activeCursor =
        !detailRef.current &&
        pointerInside &&
        idleMs < 650 &&
        pUniforms.uWave.value > 0.25
          ? 1.0
          : 0.0;
      pUniforms.uHoverStrength.value +=
        (activeCursor - pUniforms.uHoverStrength.value) * (activeCursor > 0.5 ? 0.14 : 0.045);

      pUniforms.uMouse3D.value.copy(smoothMouse3D);
      pUniforms.uMouseVel.value.copy(smoothVel);

      if (activeCursor > 0.5 && smoothVel.length() > 0.04) {
        khmerAudio.playSandWhisper(Math.min(0.85, smoothVel.length() * 5.2));
      }

      if (dustRevealPlane.visible && trailCtx) {
        dustUniforms.uTime.value = elapsed;
        trailCtx.globalCompositeOperation = "source-over";
        trailCtx.fillStyle = `rgba(0, 0, 0, ${(dt * 0.65).toFixed(4)})`;
        trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
        trailTex.needsUpdate = true;
      }

      if (heroGroup.visible) {
        heroGroup.rotation.y += (pointerNDC.x * 0.07 - heroGroup.rotation.y) * 0.04;
        heroGroup.rotation.x += (-pointerNDC.y * 0.038 - heroGroup.rotation.x) * 0.04;
        heroGroup.position.y = Math.sin(elapsed * 0.7) * 0.02;
        templeHall.group.rotation.y = heroGroup.rotation.y * 0.4;
      }

      if (awCrystal.group.visible) {
        awCrystal.uniforms.uTime.value = elapsed;
        awCrystal.causticUniforms.uTime.value = elapsed;
        const hTarget = hoveredCrystal === "angkor-wat" ? 1 : 0;
        awCrystal.uniforms.uHover.value += (hTarget - awCrystal.uniforms.uHover.value) * 0.08;
        awCrystal.uniforms.uParallax.value.x +=
          (pointerNDC.x - awCrystal.uniforms.uParallax.value.x) * 0.06;
        awCrystal.uniforms.uParallax.value.y +=
          (pointerNDC.y - awCrystal.uniforms.uParallax.value.y) * 0.06;
        awCrystal.uniforms.uCursorLocal.value.lerp(pointerNDC, 0.1);

        awCrystal.mesh.rotation.y +=
          (pointerNDC.x * 0.16 + Math.sin(elapsed * 0.42) * 0.035 - awCrystal.mesh.rotation.y) * 0.05;
        awCrystal.mesh.rotation.x +=
          (-pointerNDC.y * 0.1 + Math.cos(elapsed * 0.36) * 0.025 - awCrystal.mesh.rotation.x) * 0.05;
        awCrystal.mesh.position.y = Math.sin(elapsed * 0.85) * 0.055;
      }

      if (bayonCrystal.group.visible) {
        bayonCrystal.uniforms.uTime.value = elapsed;
        bayonCrystal.causticUniforms.uTime.value = elapsed;
        const hTarget = hoveredCrystal === "bayon" ? 1 : 0;
        bayonCrystal.uniforms.uHover.value += (hTarget - bayonCrystal.uniforms.uHover.value) * 0.08;
        bayonCrystal.uniforms.uParallax.value.x +=
          (pointerNDC.x - bayonCrystal.uniforms.uParallax.value.x) * 0.06;
        bayonCrystal.uniforms.uParallax.value.y +=
          (pointerNDC.y - bayonCrystal.uniforms.uParallax.value.y) * 0.06;
        bayonCrystal.uniforms.uCursorLocal.value.lerp(pointerNDC, 0.1);

        bayonCrystal.mesh.rotation.y +=
          (pointerNDC.x * 0.16 + Math.cos(elapsed * 0.4) * 0.035 - bayonCrystal.mesh.rotation.y) * 0.05;
        bayonCrystal.mesh.rotation.x +=
          (-pointerNDC.y * 0.1 + Math.sin(elapsed * 0.34) * 0.025 - bayonCrystal.mesh.rotation.x) * 0.05;
        bayonCrystal.mesh.position.y = Math.sin(elapsed * 0.8 + 1.2) * 0.055;
      }

      if (gatewayGroup.visible) {
        vortexUniforms.uTime.value = elapsed;

        // Heavy, silky circular stone inertia when scrolling through the Mandala Threshold
        const targetMandala = sectionRef.current === 3 ? mandalaProgressRef.current : (sectionRef.current > 3 ? 1 : 0);
        smoothMandala += (targetMandala - smoothMandala) * 0.055;
        vortexUniforms.uReveal.value = smoothMandala;

        // Glide forward smoothly through the concentric carved stone rings
        gatewayGroup.position.z = gatewayAnim.tunnelZ + smoothMandala * 6.4;

        // Outer carved stone archway slowly expands circularly & fades past the camera edges
        const archOpen = smoothstep(0.05, 0.56, smoothMandala);
        outerArchPlane.scale.setScalar(1.0 + smoothMandala * 0.72);
        outerArchPlane.rotation.z = smoothMandala * 0.16;
        outerArchMat.opacity = gatewayAnim.opacity * 0.98 * (1.0 - archOpen);

        // 6 concentric Angkor lotus & basalt rings rotate circularly in opposing directions, opening like an iris!
        for (let i = 0; i < gatewayRings.length; i++) {
          const ring = gatewayRings[i];
          ring.idleAngle += ring.speed * dt;
          const spiralTurn = ring.dir * smoothMandala * (1.25 + i * 0.44);
          ring.group.rotation.z = ring.idleAngle + spiralTurn;

          const irisExpand = 1.0 + smoothstep(i * 0.07, 0.95, smoothMandala) * (0.46 + (5 - i) * 0.11);
          ring.group.scale.setScalar(irisExpand);

          // Fade each carved ring smoothly as it glides past the camera lens (no abrupt clipping!)
          const worldZ = gatewayGroup.position.z + ring.baseZ;
          const distToCam = camera.position.z - worldZ;
          const passFade = smoothstep(0.65, 2.45, distToCam);
          const ringAlpha = gatewayAnim.opacity * passFade;
          ring.mats[0].opacity = ringAlpha;
          ring.mats[1].opacity = ringAlpha * 0.85;
        }

        gatewayGroup.rotation.y += (pointerNDC.x * 0.05 - gatewayGroup.rotation.y) * 0.04;
        gatewayGroup.rotation.x += (-pointerNDC.y * 0.035 - gatewayGroup.rotation.x) * 0.04;

        // While scrolling through the Mandala (Section 3), slowly unveil the monument ALREADY floating inside!
        if (sectionRef.current === 3) {
          const mIdx = monumentRef.current;
          if (smoothMandala > 0.025) {
            monumentsGroup.visible = true;
            const emerge = smoothstep(0.04, 1.0, smoothMandala);
            monumentsGroup.position.z = -4.2 * (1.0 - emerge);
            monumentsGroup.position.y = Math.sin(elapsed * 0.8) * 0.045 * emerge;
            monumentsGroup.scale.setScalar(0.32 + 0.68 * emerge);
            monumentsGroup.rotation.z = -(1.0 - emerge) * 0.24;

            monPlanes.forEach((item, i) => {
              const isCur = i === mIdx;
              item.mesh.visible = isCur;
              item.uniforms.uOpacity.value = isCur ? smoothstep(0.05, 0.56, smoothMandala) : 0;
              item.uniforms.uWave.value = 0;
            });

            // Subtle hypnotic circular camera roll & arc as you spiral through the center (levels to 0 at 100%)
            camera.rotation.z = Math.sin(smoothMandala * Math.PI) * 0.13;
            camera.position.x = Math.sin(smoothMandala * Math.PI) * 0.18;
            camera.position.y = emerge * 0.25;
            camera.position.z =
              getResponsiveZ(7.6) + (getResponsiveZ(7.4) - getResponsiveZ(7.6)) * emerge;
          } else {
            monumentsGroup.visible = false;
            camera.rotation.z *= 0.9;
          }
        }
      }

      if (monumentsGroup.visible && sectionRef.current === 4) {
        monumentsGroup.rotation.y += (pointerNDC.x * 0.085 - monumentsGroup.rotation.y) * 0.05;
        monumentsGroup.rotation.x += (-pointerNDC.y * 0.045 - monumentsGroup.rotation.x) * 0.05;
        monumentsGroup.position.y = (isPortraitViewport() ? 0.72 : 0) + Math.sin(elapsed * 0.8) * 0.045;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
      renderer.dispose();
      pGeo.dispose();
      pMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onSceneReady]);

  useEffect(() => {
    if (!isLoaded || !controllerRef.current) return;
    // Skip redundant section-0 reset on initial page load so Hero never flickers or snaps!
    if (prevSectionRef.current === sectionIndex) return;
    prevSectionRef.current = sectionIndex;
    controllerRef.current.transitionToSection(sectionIndex);
  }, [sectionIndex, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !controllerRef.current || sectionIndex !== 4) return;
    controllerRef.current.selectMonument(monumentIndex);
  }, [monumentIndex, sectionIndex, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !controllerRef.current) return;
    if (sectionIndex === 0 || sectionIndex === 4) {
      controllerRef.current.applyWaveTarget(sandPhase);
    }
  }, [sandPhase, sectionIndex, isLoaded]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 h-full w-full"
      aria-label="Interactive 3D Khmer Empire Scene"
    />
  );
}
