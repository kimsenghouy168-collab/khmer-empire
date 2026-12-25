"use client";

import React, { useEffect, useRef } from "react";
import { RealmDetail } from "@/data/khmerData";
import { khmerAudio } from "@/lib/audioEngine";

interface DustRevealLayerProps {
  realm: RealmDetail;
  active: boolean;
  disabled?: boolean;
}

interface DustGrain {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  warmth: number;
  swirlSign: number;
}

/**
 * Interactive Sandstone-Dust Brush-Reveal Background
 * Exclusively active on the Angkor Wat & Bayon crystal sections.
 * - Keeps 5 historical Khmer plates completely hidden initially beneath matte sandstone dust.
 * - Moving the cursor organically parts & swirls sandstone particles with feathered irregular edges.
 * - When cursor pauses or leaves, particles flow smoothly inward to re-cover the area within ~1.7s.
 */
export default function DustRevealLayer({
  realm,
  active,
  disabled = false,
}: DustRevealLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  const disabledRef = useRef(disabled);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Offscreen low-res feathered mask canvas for organic irregular dust parting
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    if (!maskCtx) return;

    // Pre-baked fine matte sandstone noise pattern so the dust veil looks tactile, never flat
    const grainTile = document.createElement("canvas");
    grainTile.width = 160;
    grainTile.height = 160;
    const gCtx = grainTile.getContext("2d");
    if (gCtx) {
      const img = gCtx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random();
        img.data[i] = 175 + Math.floor(v * 55);
        img.data[i + 1] = 148 + Math.floor(v * 45);
        img.data[i + 2] = 104 + Math.floor(v * 32);
        img.data[i + 3] = Math.random() > 0.72 ? Math.floor(14 + v * 28) : 0;
      }
      gCtx.putImageData(img, 0, 0);
    }
    const dustPattern = ctx.createPattern(grainTile, "repeat");

    let width = 0;
    let height = 0;
    const maskScale = 0.45;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      maskCanvas.width = Math.max(1, Math.floor(width * maskScale));
      maskCanvas.height = Math.max(1, Math.floor(height * maskScale));
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    const grains: DustGrain[] = [];
    const MAX_GRAINS = 1350;

    let lastX = -999;
    let lastY = -999;

    const stampOrganicBrush = (x: number, y: number, vx: number, vy: number) => {
      const mx = x * maskScale;
      const my = y * maskScale;
      const speed = Math.hypot(vx, vy);
      const baseR = (54 + Math.min(speed * 1.5, 48)) * maskScale;

      // Sweeping silky wind-blown ribbon lobes matching concept 06
      const lobes = 9;
      for (let i = 0; i < lobes; i++) {
        const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * 2.4;
        const dist = (0.1 + Math.random() * 0.85) * baseR;
        const lx = mx + Math.cos(angle) * dist + (Math.random() - 0.5) * 16 * maskScale;
        const ly = my + Math.sin(angle) * dist + (Math.random() - 0.5) * 16 * maskScale;
        const lr = baseR * (0.42 + Math.random() * 0.65);

        const grad = maskCtx.createRadialGradient(lx, ly, lr * 0.06, lx, ly, lr);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.46)");
        grad.addColorStop(0.5, "rgba(255, 255, 255, 0.2)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        maskCtx.globalCompositeOperation = "lighter";
        maskCtx.fillStyle = grad;
        maskCtx.beginPath();
        maskCtx.arc(lx, ly, lr, 0, Math.PI * 2);
        maskCtx.fill();
      }

      // Spawn rich golden-sandstone wind curls along the parted edge
      const spawnCount = Math.min(26, Math.max(9, Math.floor(speed * 0.65)));
      for (let i = 0; i < spawnCount; i++) {
        if (grains.length >= MAX_GRAINS) {
          grains.shift();
        }
        const a = Math.random() * Math.PI * 2;
        const rOffset = 22 + Math.random() * 58;
        const sx = x + Math.cos(a) * rOffset;
        const sy = y + Math.sin(a) * rOffset;
        const outForce = 0.9 + Math.random() * 2.5;
        grains.push({
          originX: sx,
          originY: sy,
          x: sx,
          y: sy,
          vx: Math.cos(a) * outForce + vx * 0.2 + (Math.random() - 0.5) * 1.0,
          vy: Math.sin(a) * outForce + vy * 0.2 + (Math.random() - 0.5) * 1.0,
          age: 0,
          maxAge: 1.5 + Math.random() * 0.5, // smoothly returns inward within 1.5–2.0s
          size: 0.7 + Math.random() * 2.2,
          warmth: Math.random(),
          swirlSign: Math.random() > 0.5 ? 1 : -1,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeRef.current || disabledRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        lastX = -999;
        return;
      }

      if (lastX < -500) {
        lastX = x;
        lastY = y;
        stampOrganicBrush(x, y, 0, 0);
        return;
      }

      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);

      if (dist > 3) {
        const steps = Math.min(6, Math.ceil(dist / 16));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          stampOrganicBrush(lastX + dx * t, lastY + dy * t, dx / steps, dy / steps);
        }
        if (dist > 10) {
          khmerAudio.playSandWhisper(Math.min(0.85, dist / 65));
        }
        lastX = x;
        lastY = y;
      }
    };

    const onPointerLeave = () => {
      lastX = -999;
      lastY = -999;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let prevTime = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min((now - prevTime) * 0.001, 0.05);
      prevTime = now;

      if (!activeRef.current) return;

      // 1. Gently heal the reveal mask so exposed historical imagery smoothly recovers in ~1.7s
      maskCtx.globalCompositeOperation = "destination-out";
      maskCtx.fillStyle = `rgba(0, 0, 0, ${(dt * 0.72).toFixed(4)})`;
      maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

      // 2. Paint full opaque matte sandstone-veil matching the realm's atmospheric gradient
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);

      const bgGrad = ctx.createRadialGradient(
        width * 0.52,
        height * 0.46,
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      bgGrad.addColorStop(0, realm.palette.bgCenter);
      bgGrad.addColorStop(1, realm.palette.bgEdge);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      if (dustPattern) {
        ctx.fillStyle = dustPattern;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Punch out organic feathered openings along cursor path so hidden Khmer plates show through
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(maskCanvas, 0, 0, width, height);

      // 4. Draw swirling outward -> inward returning sandstone dust particles along edges
      ctx.globalCompositeOperation = "source-over";
      for (let i = grains.length - 1; i >= 0; i--) {
        const g = grains[i];
        g.age += dt;
        if (g.age >= g.maxAge) {
          grains.splice(i, 1);
          continue;
        }

        const progress = g.age / g.maxAge;
        // First 35%: swirl outward with fluid turbulence; remaining 65%: spring gently back inward
        if (progress < 0.35) {
          const curl = 0.06 * g.swirlSign;
          const nvx = g.vx * Math.cos(curl) - g.vy * Math.sin(curl);
          const nvy = g.vx * Math.sin(curl) + g.vy * Math.cos(curl);
          g.vx = nvx * 0.94;
          g.vy = nvy * 0.94;
          g.x += g.vx;
          g.y += g.vy;
        } else {
          const returnForce = (progress - 0.35) * 0.14;
          g.vx += (g.originX - g.x) * returnForce;
          g.vy += (g.originY - g.y) * returnForce;
          g.vx *= 0.84;
          g.vy *= 0.84;
          g.x += g.vx;
          g.y += g.vy;
        }

        const fadeIn = Math.min(1, progress * 6);
        const fadeOut = Math.max(0, 1 - Math.pow(progress, 2.2));
        const alpha = fadeIn * fadeOut * 0.82;

        const r = Math.round(186 + g.warmth * 52);
        const gr = Math.round(154 + g.warmth * 42);
        const b = Math.round(104 + g.warmth * 28);

        ctx.fillStyle = `rgba(${r}, ${gr}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [realm]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden transition-opacity duration-1000 ${
        active ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Hidden historical Khmer imagery layer (completely covered by the dust veil initially) */}
      <div className="absolute inset-0 bg-[#0d0b09]">
        {realm.revealPlates.map((plate, idx) => (
          <div
            key={`${realm.id}-plate-${idx}`}
            className="absolute overflow-hidden border border-[#d6ab62]/20 shadow-2xl"
            style={{
              left: `${plate.x}%`,
              top: `${plate.y}%`,
              width: `${plate.w}%`,
              height: `${plate.h}%`,
              transform: `rotate(${plate.rotate}deg)`,
            }}
          >
            <img
              src={plate.image}
              alt={plate.caption}
              className="h-full w-full object-cover brightness-[0.85] contrast-[1.06] saturate-[0.88]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090806]/80 via-transparent to-[#090806]/20" />
            <span className="absolute bottom-2.5 left-3 text-[9px] tracking-[0.22em] uppercase text-[#e6cf9f]/80">
              {plate.caption}
            </span>
          </div>
        ))}
      </div>

      {/* Interactive Matte Sandstone Dust Veil + Dynamic Swirling Grains Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
