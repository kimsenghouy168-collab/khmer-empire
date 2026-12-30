"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MONUMENTS, REALMS, RealmDetail } from "@/data/khmerData";
import { MonumentId } from "@/data/monumentExpeditions";
import { RELIEF_PLATES, ReliefPlate } from "@/data/basReliefData";
import { khmerAudio } from "@/lib/audioEngine";
import { khmerNarrator } from "@/lib/narratorEngine";
import { Language, UI_COPY } from "@/lib/i18n";
import MandalaLoader from "@/components/MandalaLoader";
import UnifiedSceneCanvas, { SandPhase } from "@/components/UnifiedSceneCanvas";
import HeroOverlay from "@/components/HeroOverlay";
import RealmOverlay from "@/components/RealmOverlay";
import GatewayOverlay from "@/components/GatewayOverlay";
import MonumentsOverlay from "@/components/MonumentsOverlay";
import RealmDetailModal from "@/components/RealmDetailModal";
import MonumentExplorerModal from "@/components/MonumentExplorerModal";
import ImperialAtlasModal from "@/components/atlas/ImperialAtlasModal";
import ReturningHomeModal from "@/components/repatriation/ReturningHomeModal";
import BasReliefDecoderModal from "@/components/reliefs/BasReliefDecoderModal";
import ChronicleQuizModal from "@/components/quiz/ChronicleQuizModal";
import EquinoxCompanionModal from "@/components/equinox/EquinoxCompanionModal";
import HistorianSteleModal from "@/components/historian/HistorianSteleModal";
import AtmosphereOverlay from "@/components/AtmosphereOverlay";
import NavigationBar from "@/components/NavigationBar";
import CustomCursor from "@/components/CustomCursor";

const PRELOAD_URLS = [
  "/assets/paintings/war-elephants.jpg",
  "/assets/paintings/ocean-of-milk.jpg",
  "/assets/paintings/apsara-dancers.jpg",
  "/assets/paintings/tonle-sap-barges.jpg",
  "/assets/hero/sovereign-sculpt.png",
  "/assets/hero/sovereign-depth.png",
  "/assets/crystals/angkor-wat-crystal.png",
  "/assets/crystals/bayon-crystal.png",
  "/assets/gateway/ring-0.png",
  "/assets/gateway/ring-1.png",
  "/assets/gateway/ring-2.png",
  "/assets/gateway/ring-3.png",
  "/assets/gateway/ring-4.png",
  "/assets/gateway/ring-5.png",
  "/assets/gateway/outer-arch-frame.png",
  "/assets/monuments/angkor-wat-sculpt.png",
  "/assets/monuments/bayon-sculpt.png",
  "/assets/monuments/koh-ker-sculpt.png",
  "/assets/monuments/sandstone-pbr.jpg",
  "/assets/reveal/angkor-collage.jpg",
  "/assets/reveal/bayon-collage.jpg",
];

const TOTAL_SECTIONS = 5; // 0: Hero, 1: Angkor Wat, 2: Bayon, 3: Gateway, 4: Monuments

export default function KhmerExperience() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [assetsDone, setAssetsDone] = useState(false);
  const [minLoaderDone, setMinLoaderDone] = useState(false);
  const [loaderExiting, setLoaderExiting] = useState(false);
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const [lang, setLang] = useState<Language>("km"); // Default website language is Khmer, switchable to English!
  const [sectionIndex, setSectionIndex] = useState(0);
  const [monumentIndex, setMonumentIndex] = useState(0);
  const [sandPhase, setSandPhase] = useState<SandPhase>("solid");
  const [mandalaProgress, setMandalaProgress] = useState(0);
  const [activeDetail, setActiveDetail] = useState<RealmDetail | null>(null);
  const [explorerMonumentId, setExplorerMonumentId] = useState<MonumentId | null>(null);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [repatriationOpen, setRepatriationOpen] = useState(false);
  const [reliefPlateId, setReliefPlateId] = useState<ReliefPlate["id"] | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [equinoxOpen, setEquinoxOpen] = useState(false);
  const [historianOpen, setHistorianOpen] = useState(false);
  const [isCrystalHovered, setIsCrystalHovered] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true); // Audio ON by default — unlocks automatically on first gesture!
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const isTransitioningRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const lastSandInteractionRef = useRef<number>(0);
  const mandalaTargetRef = useRef(0);
  const mandalaTweenRef = useRef<gsap.core.Tween | null>(null);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleUserSandInteract = useCallback(() => {
    lastSandInteractionRef.current = Date.now();
  }, []);

  // Automatically unlock Web Audio & Narrator on the user's very first click/tap/keypress anywhere on the page!
  useEffect(() => {
    khmerAudio.setEnabled(true);
    const unsub = khmerAudio.subscribeUnlock((unlocked) => setAudioUnlocked(unlocked));
    const unlockOnce = () => {
      khmerAudio.unlock(true);
      khmerNarrator.unlock();
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("mousedown", unlockOnce, { passive: true });
    window.addEventListener("click", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.addEventListener("touchstart", unlockOnce, { passive: true });
    return () => {
      unsub();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("mousedown", unlockOnce);
      window.removeEventListener("click", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
      window.removeEventListener("touchstart", unlockOnce);
    };
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === "km" ? "en" : "km"));
  }, []);

  useEffect(() => {
    let loaded = 0;
    const total = PRELOAD_URLS.length;
    let cancelled = false;

    const bump = () => {
      loaded += 1;
      if (!cancelled) {
        const pct = Math.round((loaded / total) * 94);
        setLoadProgress((prev) => Math.max(prev, pct));
        if (loaded >= total) {
          setAssetsDone(true);
        }
      }
    };

    PRELOAD_URLS.forEach((url) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = url;
    });

    const minTimer = window.setTimeout(() => {
      if (!cancelled) setMinLoaderDone(true);
    }, 680);

    const fallback = window.setTimeout(() => {
      if (!cancelled) {
        setAssetsDone(true);
        setMinLoaderDone(true);
      }
    }, 2800);

    return () => {
      cancelled = true;
      window.clearTimeout(minTimer);
      window.clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!assetsDone || !sceneReady || !minLoaderDone || isLoaded) return;

    setLoadProgress(100);
    const t2 = window.setTimeout(() => {
      setLoaderExiting(true);
      setIsLoaded(true);
    }, 340);
    const t3 = window.setTimeout(() => {
      setLoaderHidden(true);
    }, 1350);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [assetsDone, sceneReady, minLoaderDone, isLoaded]);

  /**
   * Poetic "Sands of Time" Automatic Breathing Cycle (Hero & Monuments):
   * 1. Opens in 100% pure crisp 3D sculpture ("solid") for 4.5s.
   * 2. Golden wave sweeps across, dissolving stone into 88,000 exact-matched sand particles ("dissolving" -> "particles").
   * 3. User plays & swirls the living sand freely (automatically extends while cursor is active!).
   * 4. Once user rests for ~2.6s after the interactive window, particles coalesce smoothly back into solid 3D ("reforming" -> "solid").
   */
  useEffect(() => {
    if (!isLoaded || activeDetail || explorerMonumentId || atlasOpen || repatriationOpen || reliefPlateId || quizOpen || equinoxOpen || historianOpen) return;
    if (sectionIndex !== 0 && sectionIndex !== 4) {
      setSandPhase("solid");
      return;
    }

    let timer = 0;

    if (sandPhase === "solid") {
      // Admire pure 3D sculpture for 4.8 seconds, then dissolve gracefully into living sand
      timer = window.setTimeout(() => {
        khmerAudio.playSandWhisper(0.6);
        setSandPhase("dissolving");
      }, 4800);
    } else if (sandPhase === "dissolving") {
      timer = window.setTimeout(() => {
        setSandPhase("particles");
      }, 2250);
    } else if (sandPhase === "particles") {
      // Hold interactive sand phase for at least 6.5s, and keep extending while user interacts!
      const checkReform = () => {
        const sinceInteract = Date.now() - lastSandInteractionRef.current;
        if (sinceInteract < 2600) {
          timer = window.setTimeout(checkReform, 1200);
        } else {
          khmerAudio.playSandWhisper(0.5);
          setSandPhase("reforming");
        }
      };
      timer = window.setTimeout(checkReform, 6500);
    } else if (sandPhase === "reforming") {
      timer = window.setTimeout(() => {
        setSandPhase("solid");
      }, 2200);
    }

    return () => window.clearTimeout(timer);
  }, [sandPhase, sectionIndex, monumentIndex, isLoaded, activeDetail, explorerMonumentId, atlasOpen, repatriationOpen, reliefPlateId, quizOpen, equinoxOpen, historianOpen]);

  const handleToggleSandNow = useCallback(() => {
    khmerAudio.playMorphSlide();
    setSandPhase((prev) =>
      prev === "solid" || prev === "reforming" ? "dissolving" : "reforming"
    );
  }, []);

  const navigateToSection = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SECTIONS - 1, nextIndex));
      if (clamped === sectionIndex || isTransitioningRef.current || activeDetail) {
        return;
      }

      if (mandalaTweenRef.current) {
        mandalaTweenRef.current.kill();
        mandalaTweenRef.current = null;
      }

      isTransitioningRef.current = true;
      const dir: 1 | -1 = clamped > sectionIndex ? 1 : -1;
      khmerAudio.playTransitionWhoosh(dir);
      khmerAudio.setSectionAtmosphere(clamped);

      // When reversing back from Monuments (4) into Mandala Gateway (3), unwind circularly from 0.78 -> 0.0
      if (sectionIndex === 4 && clamped === 3) {
        const proxy = { v: 0.78 };
        mandalaTargetRef.current = 0.78;
        setMandalaProgress(0.78);
        mandalaTweenRef.current = gsap.to(proxy, {
          v: 0,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            mandalaTargetRef.current = proxy.v;
            setMandalaProgress(proxy.v);
          },
        });
      } else {
        mandalaTargetRef.current = clamped > 3 ? 1 : 0;
        setMandalaProgress(clamped > 3 ? 1 : 0);
      }

      setSandPhase("solid");
      setSectionIndex(clamped);
      window.setTimeout(() => {
        isTransitioningRef.current = false;
        wheelAccumRef.current = 0;
      }, clamped === 4 && sectionIndex === 3 ? 650 : 1100);
    },
    [sectionIndex, activeDetail]
  );

  // Smooth slow circular voyage through the Mandala when clicking the center reticle or pressing Down Arrow
  const playMandalaCircularVoyage = useCallback(() => {
    if (sectionIndex !== 3 || isTransitioningRef.current || activeDetail) return;
    if (mandalaTweenRef.current) mandalaTweenRef.current.kill();
    const proxy = { v: mandalaTargetRef.current };
    const remaining = Math.max(0.25, 1 - proxy.v);
    let lastSoundStep = -1;
    khmerAudio.playMandalaTurn(proxy.v);
    mandalaTweenRef.current = gsap.to(proxy, {
      v: 1,
      duration: 3.0 * remaining,
      ease: "power2.inOut",
      onUpdate: () => {
        mandalaTargetRef.current = proxy.v;
        setMandalaProgress(proxy.v);
        const stepBucket = Math.floor(proxy.v * 7);
        if (stepBucket !== lastSoundStep) {
          lastSoundStep = stepBucket;
          khmerAudio.playMandalaTurn(proxy.v);
        }
      },
      onComplete: () => {
        mandalaTweenRef.current = null;
        navigateToSection(4);
      },
    });
  }, [sectionIndex, activeDetail, navigateToSection]);

  const handleSelectMonument = useCallback((nextMonIdx: number) => {
    setMonumentIndex(nextMonIdx);
    // Monument morph handles dissolve -> morph -> solidify automatically, then restarts fresh solid pause!
    setSandPhase("solid");
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const onWheel = (e: WheelEvent) => {
      if (activeDetail || explorerMonumentId || atlasOpen || repatriationOpen || reliefPlateId || quizOpen || equinoxOpen || historianOpen) return;
      e.preventDefault();
      if (isTransitioningRef.current) return;

      // On Section 3 (Mandala Gateway), scroll slowly rotates the circular rings & parts the center to reveal Angkor Wat!
      if (sectionIndex === 3) {
        if (mandalaTweenRef.current) {
          mandalaTweenRef.current.kill();
          mandalaTweenRef.current = null;
        }
        const cur = mandalaTargetRef.current;

        if (e.deltaY > 0) {
          const step = Math.min(0.135, Math.max(0.028, Math.abs(e.deltaY) / 980));
          const next = Math.min(1, cur + step);
          mandalaTargetRef.current = next;
          setMandalaProgress(next);
          if (Math.abs(e.deltaY) > 8) khmerAudio.playMandalaTurn(next);

          if (next >= 0.985) {
            navigateToSection(4);
          }
          return;
        } else if (e.deltaY < 0) {
          if (cur > 0.015) {
            const step = Math.min(0.135, Math.max(0.028, Math.abs(e.deltaY) / 980));
            const next = Math.max(0, cur - step);
            mandalaTargetRef.current = next;
            setMandalaProgress(next);
            if (Math.abs(e.deltaY) > 8) khmerAudio.playMandalaTurn(next);
            wheelAccumRef.current = 0;
            return;
          }
          // Already fully closed at 0 -> allow upward scroll to return to The Bayon
          wheelAccumRef.current += e.deltaY;
          if (wheelAccumRef.current < -52) {
            wheelAccumRef.current = 0;
            navigateToSection(2);
          }
          return;
        }
      }

      wheelAccumRef.current += e.deltaY;
      if (Math.abs(wheelAccumRef.current) > 48) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        navigateToSection(sectionIndex + dir);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (activeDetail || explorerMonumentId || atlasOpen || repatriationOpen || reliefPlateId || quizOpen || equinoxOpen || historianOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, input, [role='button']")) {
        touchStartYRef.current = null;
        touchStartXRef.current = null;
        return;
      }
      touchStartYRef.current = e.touches[0].clientY;
      touchStartXRef.current = e.touches[0].clientX;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (activeDetail || explorerMonumentId || atlasOpen || repatriationOpen || reliefPlateId || quizOpen || equinoxOpen || historianOpen || touchStartYRef.current === null || touchStartXRef.current === null) return;
      const dy = touchStartYRef.current - e.changedTouches[0].clientY;
      const dx = touchStartXRef.current - e.changedTouches[0].clientX;
      touchStartYRef.current = null;
      touchStartXRef.current = null;

      if (Math.abs(dy) > Math.abs(dx) * 1.35 && Math.abs(dy) > 72) {
        if (sectionIndex === 3 && dy > 0) {
          playMandalaCircularVoyage();
        } else {
          navigateToSection(sectionIndex + (dy > 0 ? 1 : -1));
        }
      } else if (sectionIndex === 4 && Math.abs(dx) > Math.abs(dy) * 1.25 && Math.abs(dx) > 56) {
        khmerAudio.playMorphSlide();
        handleSelectMonument(
          dx > 0
            ? (monumentIndex + 1) % MONUMENTS.length
            : (monumentIndex - 1 + MONUMENTS.length) % MONUMENTS.length
        );
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (activeDetail || explorerMonumentId || atlasOpen || repatriationOpen || reliefPlateId || quizOpen || equinoxOpen || historianOpen) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        if (sectionIndex === 3) {
          playMandalaCircularVoyage();
        } else {
          navigateToSection(sectionIndex + 1);
        }
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        navigateToSection(sectionIndex - 1);
      } else if (sectionIndex === 4 && e.key === "ArrowRight") {
        khmerAudio.playMorphSlide();
        handleSelectMonument((monumentIndex + 1) % MONUMENTS.length);
      } else if (sectionIndex === 4 && e.key === "ArrowLeft") {
        khmerAudio.playMorphSlide();
        handleSelectMonument((monumentIndex - 1 + MONUMENTS.length) % MONUMENTS.length);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    isLoaded,
    sectionIndex,
    monumentIndex,
    activeDetail,
    explorerMonumentId,
    atlasOpen,
    repatriationOpen,
    reliefPlateId,
    quizOpen,
    equinoxOpen,
    historianOpen,
    navigateToSection,
    handleSelectMonument,
    playMandalaCircularVoyage,
  ]);

  const handleToggleSound = useCallback(() => {
    khmerAudio.unlock();
    setSoundEnabled((prev) => {
      const next = !prev;
      khmerAudio.setEnabled(next);
      if (next) {
        khmerAudio.setSectionAtmosphere(sectionIndex);
        khmerAudio.playHoverChime(1.0);
      }
      return next;
    });
  }, [sectionIndex]);

  const handleCrystalClick = useCallback((realmId: "angkor-wat" | "bayon") => {
    const found = REALMS.find((r) => r.id === realmId) ?? null;
    setActiveDetail(found);
  }, []);

  const getStageGradient = () => {
    if (sectionIndex === 0) {
      return "radial-gradient(ellipse 68% 66% at 54% 44%, #251e16 0%, #110e0a 56%, #070706 100%)";
    }
    if (sectionIndex === 1) {
      return "radial-gradient(ellipse 68% 68% at 56% 42%, #483b2a 0%, #272017 48%, #110e0b 100%)";
    }
    if (sectionIndex === 2) {
      return "radial-gradient(ellipse 68% 68% at 54% 40%, #374338 0%, #202620 50%, #10130f 100%)";
    }
    if (sectionIndex === 3) {
      return "radial-gradient(ellipse 62% 62% at 50% 50%, #2b2217 0%, #130f0b 58%, #080706 100%)";
    }
    if (monumentIndex === 1) {
      return "radial-gradient(ellipse 66% 64% at 58% 38%, #35382e 0%, #1d1e19 52%, #11100e 100%)";
    }
    if (monumentIndex === 2) {
      return "radial-gradient(ellipse 66% 64% at 58% 38%, #473928 0%, #241d15 52%, #120f0c 100%)";
    }
    return "radial-gradient(ellipse 66% 64% at 58% 38%, #473a2b 0%, #251f18 52%, #13100d 100%)";
  };

  const isFramed = sectionIndex > 0;
  const isModalOpen = Boolean(activeDetail) || Boolean(explorerMonumentId) || atlasOpen || repatriationOpen || Boolean(reliefPlateId) || quizOpen || equinoxOpen || historianOpen;
  const showSandCue = isLoaded && !isModalOpen && (sectionIndex === 0 || sectionIndex === 4);
  const sandCopy = UI_COPY[lang].sandCue;

  const sandCueLabel =
    sandPhase === "solid"
      ? sandCopy.solid
      : sandPhase === "dissolving"
      ? sandCopy.dissolving
      : sandPhase === "particles"
      ? sandCopy.particles
      : sandCopy.reforming;

  return (
    <main className="relative flex h-[100dvh] w-screen touch-none select-none items-center justify-center overflow-hidden bg-[#080807]">
      <CustomCursor isCrystalHovered={isCrystalHovered && !isModalOpen} />

      <MandalaLoader
        progress={loadProgress}
        isExiting={loaderExiting}
        isHidden={loaderHidden}
        lang={lang}
      />

      {/* Keep WebGL stage locked at 100% size (NEVER animate width/height!) so renderer.setSize NEVER clears the canvas & flickers! */}
      <div
        className="relative h-full w-full overflow-hidden transition-[background] duration-[900ms] ease-out"
        style={{
          background: getStageGradient(),
        }}
      >
        {/* Pure GPU-composited Museum Frame Overlay (zero WebGL resize flicker!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            border: isFramed
              ? "1px solid rgba(214, 171, 98, 0.26)"
              : "1px solid transparent",
            borderRadius: isFramed ? "16px" : "0px",
            margin: isFramed ? "clamp(6px, 1.5vw, 18px)" : "0px",
            boxShadow: isFramed
              ? "0 0 0 40px #080807, inset 0 1px 0 rgba(235, 198, 134, 0.14)"
              : "0 0 0 0px #080807",
          }}
        />
        {/* Unified 3D WebGL Engine with exact-aligned 3D -> Interactive Sand -> 3D Reformation cycle */}
        <UnifiedSceneCanvas
          sectionIndex={sectionIndex}
          monumentIndex={monumentIndex}
          isLoaded={isLoaded}
          detailOpen={isModalOpen}
          sandPhase={sandPhase}
          mandalaProgress={mandalaProgress}
          onUserSandInteract={handleUserSandInteract}
          onCrystalClick={handleCrystalClick}
          onCrystalHoverChange={setIsCrystalHovered}
          onSceneReady={handleSceneReady}
        />

        <AtmosphereOverlay sectionIndex={sectionIndex} />

        <NavigationBar
          sectionIndex={sectionIndex}
          isLoaded={isLoaded}
          soundEnabled={soundEnabled}
          lang={lang}
          onToggleLang={handleToggleLang}
          onNavigate={navigateToSection}
          onOpenAtlas={() => setAtlasOpen(true)}
          onOpenRepatriation={() => setRepatriationOpen(true)}
          onOpenReliefs={() => setReliefPlateId("ocean-of-milk")}
          onOpenQuiz={() => setQuizOpen(true)}
          onOpenEquinox={() => setEquinoxOpen(true)}
          onOpenHistorian={() => setHistorianOpen(true)}
          onToggleSound={handleToggleSound}
        />

        <HeroOverlay
          visible={sectionIndex === 0}
          isLoaded={isLoaded}
          lang={lang}
          onEnterSanctuary={() => navigateToSection(1)}
          onSelectPaintingRelief={(heroId) => {
            const match = RELIEF_PLATES.find((p) => p.heroPaintingId === heroId);
            setReliefPlateId(match ? match.id : "ocean-of-milk");
          }}
        />

        <RealmOverlay
          realm={REALMS[0]}
          active={sectionIndex === 1}
          isCrystalHovered={isCrystalHovered && sectionIndex === 1}
          lang={lang}
          onEnterDetail={() => setActiveDetail(REALMS[0])}
        />

        <RealmOverlay
          realm={REALMS[1]}
          active={sectionIndex === 2}
          isCrystalHovered={isCrystalHovered && sectionIndex === 2}
          lang={lang}
          onEnterDetail={() => setActiveDetail(REALMS[1])}
        />

        <GatewayOverlay
          active={sectionIndex === 3}
          mandalaProgress={mandalaProgress}
          lang={lang}
          onPassThrough={playMandalaCircularVoyage}
        />

        <MonumentsOverlay
          active={sectionIndex === 4}
          monumentIndex={monumentIndex}
          lang={lang}
          onSelectMonument={handleSelectMonument}
          onExploreMonument={(id) => setExplorerMonumentId(id)}
        />

        {/* Gentle one-tap audio activation pill — positioned cleanly below navbar on mobile (zero CTA overlap!) */}
        {isLoaded && soundEnabled && !audioUnlocked && !isModalOpen && (
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock(true);
              khmerNarrator.unlock();
              khmerAudio.playMandalaPortal();
            }}
            className={`pointer-events-auto absolute left-1/2 top-[60px] z-30 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#d6ab62]/45 bg-[#1a140d]/88 px-3.5 py-1 text-[#f4e2be] shadow-lg backdrop-blur-md transition-all hover:border-[#f2d28b] hover:bg-[#2a2015] sm:bottom-6 sm:left-10 sm:top-auto sm:translate-x-0 sm:px-4 sm:py-1.5 ${
              lang === "km"
                ? "font-khmer text-[11px] tracking-normal sm:text-[11.5px]"
                : "text-[9px] tracking-[0.2em] uppercase sm:text-[9.5px]"
            }`}
          >
            <span className="h-2 w-2 shrink-0 animate-ping rounded-full bg-[#f0c97a]" />
            <span>
              {lang === "km" ? "ចុចទីនេះដើម្បីបើកសំឡេង" : "TAP TO ENABLE SOUND"}
            </span>
          </button>
        )}

        {/* Ultra-minimal clickable Sands-of-Time phase cue (hidden on small mobile when sound pill is showing) */}
        {showSandCue && (
          <button
            type="button"
            onClick={() => {
              khmerAudio.unlock();
              handleToggleSandNow();
            }}
            title={sandCopy.tooltip}
            className={`pointer-events-auto absolute right-5 top-[62px] z-30 hidden items-center gap-2 text-[#d8be8f]/80 outline-none transition-colors hover:text-[#f5e5c4] focus:outline-none sm:right-10 sm:top-14 sm:flex ${
              lang === "km"
                ? "font-khmer text-[11px] tracking-normal"
                : "text-[9px] tracking-[0.26em] uppercase"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                sandPhase === "particles" || sandPhase === "dissolving"
                  ? "animate-pulse bg-[#f0c97a]"
                  : "bg-[#d6ab62]/45"
              }`}
            />
            <span>{sandCueLabel}</span>
          </button>
        )}
      </div>

      <RealmDetailModal
        realm={activeDetail}
        lang={lang}
        onClose={() => setActiveDetail(null)}
        onEnter3DExplorer={(id) => {
          setActiveDetail(null);
          setExplorerMonumentId(id);
        }}
      />

      <MonumentExplorerModal
        monumentId={explorerMonumentId}
        lang={lang}
        onToggleLang={handleToggleLang}
        onSelectMonumentId={(id) => {
          setExplorerMonumentId(id);
          const idx = MONUMENTS.findIndex((m) => m.id === id);
          if (idx >= 0) setMonumentIndex(idx);
        }}
        onClose={() => setExplorerMonumentId(null)}
      />

      <ImperialAtlasModal
        open={atlasOpen}
        lang={lang}
        onToggleLang={handleToggleLang}
        onOpen3DMonument={(id) => {
          setAtlasOpen(false);
          setExplorerMonumentId(id);
          const idx = MONUMENTS.findIndex((m) => m.id === id);
          if (idx >= 0) setMonumentIndex(idx);
        }}
        onClose={() => setAtlasOpen(false)}
      />

      <ReturningHomeModal
        open={repatriationOpen}
        lang={lang}
        onToggleLang={handleToggleLang}
        onClose={() => setRepatriationOpen(false)}
      />

      <BasReliefDecoderModal
        open={Boolean(reliefPlateId)}
        initialPlateId={reliefPlateId ?? "ocean-of-milk"}
        lang={lang}
        onToggleLang={handleToggleLang}
        onClose={() => setReliefPlateId(null)}
      />

      <ChronicleQuizModal
        open={quizOpen}
        lang={lang}
        onToggleLang={handleToggleLang}
        onClose={() => setQuizOpen(false)}
      />

      <EquinoxCompanionModal
        open={equinoxOpen}
        lang={lang}
        onToggleLang={handleToggleLang}
        onOpen3DMonument={(id) => {
          setEquinoxOpen(false);
          setExplorerMonumentId(id);
          const idx = MONUMENTS.findIndex((m) => m.id === id);
          if (idx >= 0) setMonumentIndex(idx);
        }}
        onClose={() => setEquinoxOpen(false)}
      />

      <HistorianSteleModal
        open={historianOpen}
        lang={lang}
        onToggleLang={handleToggleLang}
        onNavigateDestination={(dest) => {
          setHistorianOpen(false);
          if (dest.kind === "atlas") setAtlasOpen(true);
          else if (dest.kind === "repatriation") setRepatriationOpen(true);
          else if (dest.kind === "relief") setReliefPlateId(dest.plateId);
          else if (dest.kind === "quiz") setQuizOpen(true);
          else if (dest.kind === "equinox") setEquinoxOpen(true);
          else if (dest.kind === "monument3d") {
            setExplorerMonumentId(dest.monumentId);
            const idx = MONUMENTS.findIndex((m) => m.id === dest.monumentId);
            if (idx >= 0) setMonumentIndex(idx);
          }
        }}
        onClose={() => setHistorianOpen(false)}
      />
    </main>
  );
}
