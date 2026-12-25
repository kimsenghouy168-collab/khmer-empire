"use client";

import React, { useEffect, useRef, useState } from "react";

interface CustomCursorProps {
  isCrystalHovered: boolean;
}

/**
 * Restrained museum ring cursor — remains hidden until the user actually moves their mouse.
 */
export default function CustomCursor({ isCrystalHovered }: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [hasMoved, setHasMoved] = useState(false);

  useEffect(() => {
    const pos = { x: -120, y: -120 };
    const smooth = { x: -120, y: -120 };

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setHasMoved(true);
    };
    const onLeave = () => setHasMoved(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      smooth.x += (pos.x - smooth.x) * 0.16;
      smooth.y += (pos.y - smooth.y) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${smooth.x}px, ${smooth.y}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!hasMoved) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] hidden md:block">
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 rounded-full border transition-[width,height,border-color,background-color] duration-300 ${
          isCrystalHovered
            ? "h-14 w-14 border-[#f1d192]/80 bg-[#d6ab62]/10"
            : "h-7 w-7 border-[#d6ab62]/40"
        }`}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#e8c682]/90"
      />
    </div>
  );
}
