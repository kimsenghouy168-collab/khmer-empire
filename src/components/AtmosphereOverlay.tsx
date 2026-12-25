"use client";

import React from "react";

interface AtmosphereOverlayProps {
  sectionIndex: number;
}

/**
 * Consistent museum-grade peripheral blending across every section:
 * - Soft irregular peripheral blur (center stays sharp, corners dissolve softly)
 * - Natural dark vignette & atmospheric depth
 * - Diffused golden-hour sunlight streaming from the upper-right corner
 * - Subtle organic film grain
 */
export default function AtmosphereOverlay({ sectionIndex }: AtmosphereOverlayProps) {
  const lightOpacity =
    sectionIndex === 0
      ? "opacity-95"
      : sectionIndex === 2
      ? "opacity-75"
      : sectionIndex === 3
      ? "opacity-100"
      : "opacity-85";

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Soft irregular peripheral radial blur */}
      <div className="peripheral-blur-layer absolute inset-0" />

      {/* Warm diffused upper-right sunbeam */}
      <div
        className={`sunbeam-upper-right absolute inset-0 transition-opacity duration-1000 ${lightOpacity}`}
      />

      {/* Natural dark vignette & corner depth */}
      <div className="atmosphere-vignette absolute inset-0" />

      {/* Fine antique sandstone film grain */}
      <div className="film-grain absolute inset-0" />
    </div>
  );
}
