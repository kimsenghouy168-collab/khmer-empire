"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import {
  ArchitecturalHotspot,
  MONUMENT_EXPEDITIONS,
  MonumentId,
} from "@/data/monumentExpeditions";

export interface ProjectedHotspot {
  hotspot: ArchitecturalHotspot;
  x: number;
  y: number;
  visible: boolean;
}

interface MonumentWalkthroughCanvasProps {
  monumentId: MonumentId;
  stage: number; // 0..5
  buildTarget: number; // 0..1
  isPlaying: boolean;
  focusHotspot: ArchitecturalHotspot | null;
  onUserInspect?: () => void;
  onHotspotsUpdate: (projected: ProjectedHotspot[]) => void;
}

/**
 * Seamless 3D Feathered Museum Cinema Stage Shader:
 * - Renders photorealistic chronological construction time-lapse videos (`VideoTexture`)
 *   OR razor-sharp architectural stage textures with an organic feathered oval museum
 *   vignette so the floating diorama melts cleanly into the dark warm sanctuary backdrop
 *   with ZERO rectangular borders and ZERO geometric distortion!
 */
const CINEMA_STAGE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CINEMA_STAGE_FRAGMENT = /* glsl */ `
  uniform sampler2D uPrevMap;
  uniform sampler2D uCurrMap;
  uniform sampler2D uBaseMap;
  uniform float uPrevClip;
  uniform float uCurrClip;
  uniform float uUsePrevBase;
  uniform float uUseCurrBase;
  uniform float uBlend;      // 0.0 -> 1.0 smooth cinematic dissolve between chapters
  uniform float uFeatherPrev; // 1.0 for video/opaque JPG, 0.0 if PNG already feathered
  uniform float uFeatherCurr;
  uniform float uOpacity;
  varying vec2 vUv;

  float ovalMask(vec2 uv) {
    vec2 d = vec2((uv.x - 0.5) / 0.46, (uv.y - 0.52) / 0.45);
    float r = length(d);
    float oval = 1.0 - smoothstep(0.72, 1.02, r);
    float edgeX = smoothstep(0.0, 0.06, uv.x) * smoothstep(0.0, 0.06, 1.0 - uv.x);
    float edgeY = smoothstep(0.0, 0.06, uv.y) * smoothstep(0.0, 0.06, 1.0 - uv.y);
    return oval * edgeX * edgeY;
  }

  vec4 sampleStage(sampler2D mapTex, sampler2D baseTex, float clipH, float useBase, float feather) {
    vec4 col = texture2D(mapTex, vUv);
    if (feather < 0.5 && clipH < 0.995) {
      float normY = clamp((vUv.y - 0.12) / 0.78, 0.0, 1.0);
      float mask = 1.0 - smoothstep(clipH - 0.045, clipH + 0.045, normY);
      if (useBase > 0.5) {
        vec4 b = texture2D(baseTex, vUv);
        col = vec4(mix(b.rgb, col.rgb, mask), max(b.a, col.a * mask));
      } else {
        col.a *= mask;
      }
    }
    if (feather > 0.5) {
      col.a *= ovalMask(vUv);
    }
    return col;
  }

  void main() {
    vec4 prevCol = sampleStage(uPrevMap, uBaseMap, uPrevClip, uUsePrevBase, uFeatherPrev);
    vec4 currCol = sampleStage(uCurrMap, uBaseMap, uCurrClip, uUseCurrBase, uFeatherCurr);
    vec4 merged = mix(prevCol, currCol, uBlend);

    if (merged.a < 0.01) discard;
    gl_FragColor = vec4(merged.rgb * 1.03, merged.a * uOpacity);
  }
`;

export default function MonumentWalkthroughCanvas({
  monumentId,
  stage,
  isPlaying,
  focusHotspot,
  onUserInspect,
  onHotspotsUpdate,
}: MonumentWalkthroughCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef(stage);
  const isPlayingRef = useRef(isPlaying);
  const onUserInspectRef = useRef(onUserInspect);
  const onHotspotsUpdateRef = useRef(onHotspotsUpdate);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    onUserInspectRef.current = onUserInspect;
  }, [onUserInspect]);
  useEffect(() => {
    onHotspotsUpdateRef.current = onHotspotsUpdate;
  }, [onHotspotsUpdate]);

  const stageCtrlRef = useRef<{
    transitionToStage: (nextStageIdx: number) => void;
    setVideoPlaying: (playing: boolean) => void;
    glideCameraTo: (view: {
      yaw: number;
      pitch: number;
      zoom: number;
      panX: number;
      panY: number;
    }) => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const expedition = MONUMENT_EXPEDITIONS[monumentId];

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
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.08, 6.7);

    const monumentGroup = new THREE.Group();
    scene.add(monumentGroup);

    // 1. Preload crisp static stage textures (used as instant fallback + for stages without MP4)
    const texLoader = new THREE.TextureLoader();
    const imgCache = new Map<string, THREE.Texture>();
    const loadImgTex = (url: string): THREE.Texture => {
      const existing = imgCache.get(url);
      if (existing) return existing;
      const t = texLoader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      imgCache.set(url, t);
      return t;
    };

    const stageImageTextures = expedition.stages.map((s) => loadImgTex(s.stageImage));
    const stageBaseTextures = expedition.stages.map((s) =>
      s.stageBaseImage ? loadImgTex(s.stageBaseImage) : stageImageTextures[0]
    );

    // 2. Preload VideoTextures for every stage that has a generated photorealistic MP4!
    const videoElements: (HTMLVideoElement | null)[] = [];
    const videoTextures: (THREE.VideoTexture | null)[] = [];
    const videoReadyFlags: boolean[] = expedition.stages.map(() => false);

    expedition.stages.forEach((s, idx) => {
      if (!s.stageVideo) {
        videoElements.push(null);
        videoTextures.push(null);
        return;
      }
      const vid = document.createElement("video");
      vid.src = s.stageVideo;
      vid.muted = true;
      vid.playsInline = true;
      vid.crossOrigin = "anonymous";
      vid.preload = "auto";
      vid.loop = Boolean(s.videoLoop);
      // Luxurious documentary pace (~11.5s across 8s clip so construction unfolds right alongside the narrator!)
      vid.playbackRate = s.videoLoop ? 0.85 : 0.72;

      const vTex = new THREE.VideoTexture(vid);
      vTex.colorSpace = THREE.SRGBColorSpace;
      vTex.minFilter = THREE.LinearFilter;
      vTex.magFilter = THREE.LinearFilter;

      vid.addEventListener("loadeddata", () => {
        videoReadyFlags[idx] = true;
        // If this is the currently active stage and we were showing static fallback, seamlessly switch to live video!
        if (stageRef.current === idx && activeRenderedStage === idx) {
          stageUniforms.uCurrMap.value = vTex;
          stageUniforms.uFeatherCurr.value = 1.0;
          if (isPlayingRef.current) {
            vid.play().catch(() => {});
          }
        }
      });

      videoElements.push(vid);
      videoTextures.push(vTex);
    });

    const getBestTextureForStage = (idx: number): { tex: THREE.Texture; needsFeather: number } => {
      const vt = videoTextures[idx];
      if (vt && videoReadyFlags[idx]) {
        return { tex: vt, needsFeather: 1.0 };
      }
      return { tex: stageImageTextures[idx], needsFeather: 0.0 };
    };

    const initStage = Math.max(0, Math.min(expedition.stages.length - 1, stageRef.current));
    const initStageObj = expedition.stages[initStage];
    const initSource = getBestTextureForStage(initStage);

    const stageUniforms = {
      uPrevMap: { value: initSource.tex },
      uCurrMap: { value: initSource.tex },
      uBaseMap: { value: stageBaseTextures[initStage] },
      uPrevClip: { value: initStageObj.stageClip },
      uCurrClip: { value: initStageObj.stageClip },
      uUsePrevBase: { value: initStageObj.stageBaseImage ? 1.0 : 0.0 },
      uUseCurrBase: { value: initStageObj.stageBaseImage ? 1.0 : 0.0 },
      uFeatherPrev: { value: initSource.needsFeather },
      uFeatherCurr: { value: initSource.needsFeather },
      uBlend: { value: 1.0 },
      uOpacity: { value: 1.0 },
    };

    // Match 16:9 cinema aspect ratio cleanly for photorealistic video & diorama renders
    const stageMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(7.9, 4.44, 1, 1),
      new THREE.ShaderMaterial({
        vertexShader: CINEMA_STAGE_VERTEX,
        fragmentShader: CINEMA_STAGE_FRAGMENT,
        uniforms: stageUniforms,
        transparent: true,
        depthWrite: false,
      })
    );
    stageMesh.position.set(0, 0.12, 0);
    monumentGroup.add(stageMesh);

    // Subtle sacred golden astronomical measurement rings below the floating pedestal
    const surveyGroup = new THREE.Group();
    surveyGroup.rotation.x = -Math.PI * 0.44;
    surveyGroup.position.set(0, -1.68, -0.1);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xd6ab62,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf0cf88,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
    });
    surveyGroup.add(new THREE.Mesh(new THREE.RingGeometry(2.85, 2.87, 96), outerRingMat));
    surveyGroup.add(new THREE.Mesh(new THREE.RingGeometry(2.05, 2.07, 72), innerRingMat));
    monumentGroup.add(surveyGroup);

    // Subtle ambient sanctuary dust floating around the perimeter (ultra-restrained!)
    const moteCanvas = document.createElement("canvas");
    moteCanvas.width = 32;
    moteCanvas.height = 32;
    const mCtx = moteCanvas.getContext("2d");
    if (mCtx) {
      const g = mCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
      g.addColorStop(0, "rgba(255, 236, 188, 0.85)");
      g.addColorStop(0.5, "rgba(220, 178, 108, 0.3)");
      g.addColorStop(1, "rgba(220, 178, 108, 0)");
      mCtx.fillStyle = g;
      mCtx.fillRect(0, 0, 32, 32);
    }
    const moteTex = new THREE.CanvasTexture(moteCanvas);
    const ambientCount = 90;
    const ambPos = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      ambPos[i * 3] = (Math.random() - 0.5) * 12.2;
      ambPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      ambPos[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute("position", new THREE.BufferAttribute(ambPos, 3));
    const ambMat = new THREE.PointsMaterial({
      color: 0xe6c17a,
      map: moteTex,
      size: 0.05,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ambientMotes = new THREE.Points(ambGeo, ambMat);
    scene.add(ambientMotes);

    let activeRenderedStage = -1;
    const blendDriver = { value: 1.0 };
    let blendTween: gsap.core.Tween | null = null;

    const transitionToStage = (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(expedition.stages.length - 1, nextIdx));
      const prevIdx = activeRenderedStage < 0 ? clamped : activeRenderedStage;
      const prevStage = expedition.stages[prevIdx];
      const nextStage = expedition.stages[clamped];

      // Pause all other stage videos cleanly
      videoElements.forEach((v, idx) => {
        if (!v) return;
        if (idx !== clamped) {
          v.pause();
        }
      });

      const prevSrc = getBestTextureForStage(prevIdx);
      const nextSrc = getBestTextureForStage(clamped);

      // Start the active stage's photorealistic time-lapse video from 0.0s!
      const nextVid = videoElements[clamped];
      if (nextVid) {
        try {
          nextVid.currentTime = 0;
        } catch {
          // Video metadata still loading
        }
        if (isPlayingRef.current) {
          nextVid.play().catch(() => {});
        }
      }

      if (blendTween) blendTween.kill();

      stageUniforms.uPrevMap.value = prevSrc.tex;
      stageUniforms.uCurrMap.value = nextSrc.tex;
      stageUniforms.uBaseMap.value = stageBaseTextures[clamped];
      stageUniforms.uPrevClip.value = prevStage.stageClip;
      stageUniforms.uCurrClip.value = nextStage.stageClip;
      stageUniforms.uUsePrevBase.value = prevStage.stageBaseImage ? 1.0 : 0.0;
      stageUniforms.uUseCurrBase.value = nextStage.stageBaseImage ? 1.0 : 0.0;
      stageUniforms.uFeatherPrev.value = prevSrc.needsFeather;
      stageUniforms.uFeatherCurr.value = nextSrc.needsFeather;

      activeRenderedStage = clamped;

      if (prevIdx === clamped) {
        stageUniforms.uBlend.value = 1.0;
      } else {
        blendDriver.value = 0.0;
        stageUniforms.uBlend.value = 0.0;
        blendTween = gsap.to(blendDriver, {
          value: 1.0,
          duration: 0.9,
          ease: "power2.inOut",
          onUpdate: () => {
            stageUniforms.uBlend.value = blendDriver.value;
          },
        });
      }
    };

    const setVideoPlaying = (playing: boolean) => {
      const vid = videoElements[stageRef.current];
      if (!vid) return;
      if (playing) {
        if (vid.ended) {
          try {
            vid.currentTime = 0;
          } catch {
            // ignore
          }
        }
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    };

    const camState = { yaw: 0, pitch: 0, zoom: 6.65, panX: 0, panY: 0 };
    const manualOffset = { yaw: 0, pitch: 0, zoomDelta: 0 };
    let camTween: gsap.core.Tween | null = null;

    const glideCameraTo = (view: {
      yaw: number;
      pitch: number;
      zoom: number;
      panX: number;
      panY: number;
    }) => {
      if (camTween) camTween.kill();
      gsap.to(manualOffset, { yaw: 0, pitch: 0, zoomDelta: 0, duration: 0.85, ease: "power2.out" });
      const clampedYaw = Math.max(-5, Math.min(5, view.yaw * 0.35));
      const clampedPitch = Math.max(-3, Math.min(3, view.pitch * 0.35));
      camTween = gsap.to(camState, {
        yaw: (clampedYaw * Math.PI) / 180,
        pitch: (clampedPitch * Math.PI) / 180,
        zoom: Math.max(5.2, Math.min(6.75, view.zoom)),
        panX: view.panX * 0.45,
        panY: view.panY * 0.45,
        duration: 1.5,
        ease: "power3.inOut",
      });
    };

    stageCtrlRef.current = { transitionToStage, setVideoPlaying, glideCameraTo };

    transitionToStage(initStage);
    glideCameraTo(initStageObj.cameraView);

    // Interactive Drag-to-Tilt & Scroll Zoom
    const pointerNDC = new THREE.Vector2(0, 0);
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const domEl = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointerNDC.x = nx * 2 - 1;
      pointerNDC.y = -(ny * 2 - 1);

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        manualOffset.yaw = Math.max(-0.18, Math.min(0.18, manualOffset.yaw + dx * 0.003));
        manualOffset.pitch = Math.max(-0.11, Math.min(0.11, manualOffset.pitch + dy * 0.0025));
        if (Math.hypot(dx, dy) > 4) {
          onUserInspectRef.current?.();
        }
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      manualOffset.zoomDelta = Math.max(
        -2.0,
        Math.min(1.4, manualOffset.zoomDelta + e.deltaY * 0.003)
      );
      onUserInspectRef.current?.();
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();
    let rafId = 0;
    let frameCount = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      surveyGroup.rotation.z = elapsed * 0.05;
      ambientMotes.rotation.y = elapsed * 0.012;

      const isPortrait = camera.aspect < 0.85;
      const aspectBoost =
        camera.aspect < 1.55
          ? (1.58 / Math.max(0.45, camera.aspect)) * (isPortrait ? 0.68 : 0.94)
          : 1.0;
      const goalZ = Math.max(
        4.0,
        (camState.zoom + manualOffset.zoomDelta) * Math.max(1.0, aspectBoost)
      );
      camera.position.z += (goalZ - camera.position.z) * 0.08;
      camera.position.x += (camState.panX - camera.position.x) * 0.08;
      camera.position.y += (camState.panY - camera.position.y) * 0.08;

      const gentleSway = isPlayingRef.current ? Math.sin(elapsed * 0.35) * 0.015 : 0;
      const targetRotY = camState.yaw + manualOffset.yaw + pointerNDC.x * 0.028 + gentleSway;
      const targetRotX = camState.pitch + manualOffset.pitch - pointerNDC.y * 0.016;

      monumentGroup.rotation.y += (targetRotY - monumentGroup.rotation.y) * 0.06;
      monumentGroup.rotation.x += (targetRotX - monumentGroup.rotation.x) * 0.06;
      const portraitLift = isPortrait ? 0.42 : 0.0;
      monumentGroup.position.y = portraitLift + Math.sin(elapsed * 0.6) * 0.018;

      renderer.render(scene, camera);

      frameCount += 1;
      if (frameCount % 3 === 0) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        monumentGroup.updateMatrixWorld(true);
        const projected: ProjectedHotspot[] = expedition.hotspots.map((hs) => {
          const lx = (hs.uv[0] - 0.5) * 7.9;
          const ly = (hs.uv[1] - 0.5) * 4.44 + 0.12;
          const lz = 0.06;
          tmpVec.set(lx, ly, lz).applyMatrix4(monumentGroup.matrixWorld).project(camera);
          const x = (tmpVec.x * 0.5 + 0.5) * w;
          const y = (-tmpVec.y * 0.5 + 0.5) * h;
          const inFront = tmpVec.z > -1 && tmpVec.z < 1;
          const onScreen = x > 80 && x < w - 120 && y > 90 && y < h - 190;
          return {
            hotspot: hs,
            x,
            y,
            visible: inFront && onScreen && hs.minStage <= stageRef.current,
          };
        });
        onHotspotsUpdateRef.current(projected);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (blendTween) blendTween.kill();
      if (camTween) camTween.kill();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("wheel", onWheel);
      resizeObs.disconnect();
      videoElements.forEach((v) => {
        if (!v) return;
        v.pause();
        v.src = "";
        v.load();
      });
      videoTextures.forEach((vt) => vt?.dispose());
      imgCache.forEach((t) => t.dispose());
      ambGeo.dispose();
      ambMat.dispose();
      moteTex.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) container.removeChild(domEl);
    };
  }, [monumentId]);

  useEffect(() => {
    stageCtrlRef.current?.transitionToStage(stage);
  }, [stage]);

  useEffect(() => {
    stageCtrlRef.current?.setVideoPlaying(isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    const expedition = MONUMENT_EXPEDITIONS[monumentId];
    if (focusHotspot) {
      stageCtrlRef.current?.glideCameraTo(focusHotspot.focusCamera);
    } else {
      const s = expedition.stages[stage] ?? expedition.stages[0];
      stageCtrlRef.current?.glideCameraTo(s.cameraView);
    }
  }, [monumentId, stage, focusHotspot]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Photorealistic Chronological 3D Historical Construction Film"
    />
  );
}
