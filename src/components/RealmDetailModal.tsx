"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowLeft, Compass } from "lucide-react";
import { RealmDetail } from "@/data/khmerData";
import { MonumentId } from "@/data/monumentExpeditions";
import { khmerAudio } from "@/lib/audioEngine";
import { khmerNarrator } from "@/lib/narratorEngine";
import { Language, UI_COPY } from "@/lib/i18n";

interface RealmDetailModalProps {
  realm: RealmDetail | null;
  lang: Language;
  onClose: () => void;
  onEnter3DExplorer?: (id: MonumentId) => void;
}

export default function RealmDetailModal({
  realm,
  lang,
  onClose,
  onEnter3DExplorer,
}: RealmDetailModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!realm || !panelRef.current) return;

    const tl = gsap.timeline();
    tl.fromTo(
      panelRef.current,
      { opacity: 0, scale: 0.96 },
      { opacity: 1, scale: 1, duration: 0.65, ease: "power3.out" }
    ).fromTo(
      panelRef.current.querySelectorAll(".detail-stagger"),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: "power3.out" },
      "-=0.35"
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      tl.kill();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [realm, onClose]);

  if (!realm) return null;

  const t = UI_COPY[lang];
  const tr = t.realms[realm.id];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060605]/85 p-3 backdrop-blur-xl sm:p-6"
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        ref={panelRef}
        className="museum-scroll relative h-full max-h-[94dvh] w-full max-w-6xl overflow-y-auto rounded-[18px] border border-[#d6ab62]/25 bg-[#0e0c09] shadow-[0_40px_120px_rgba(0,0,0,0.9)]"
      >
        {/* Sticky Top Return Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#d6ab62]/15 bg-[#0e0c09]/92 px-4 py-3 backdrop-blur-md sm:px-10 sm:py-4">
          <button
            type="button"
            onClick={() => {
              khmerAudio.playTransitionWhoosh(-1);
              onClose();
            }}
            onMouseEnter={() => khmerAudio.playHoverChime(0.9)}
            className={`group flex shrink-0 items-center gap-2 whitespace-nowrap text-[#e7cf9e] transition-colors hover:text-white sm:gap-3 ${
              lang === "km"
                ? "font-khmer text-[12px] tracking-normal sm:text-[12.5px]"
                : "text-[10px] tracking-[0.22em] uppercase sm:text-[11px]"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d6ab62]/40 transition-transform duration-300 group-hover:-translate-x-1">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>{t.detailModal.returnBtn}</span>
          </button>

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {onEnter3DExplorer && (
              <button
                type="button"
                onClick={() => {
                  khmerAudio.unlock();
                  khmerNarrator.unlock();
                  khmerAudio.playCrystalEnter();
                  onEnter3DExplorer(realm.id as MonumentId);
                }}
                onMouseEnter={() => khmerAudio.playHoverChime(1.15)}
                className={`flex items-center gap-1.5 whitespace-nowrap border border-[#d6ab62]/55 bg-[#2a2015]/80 px-3 py-1.5 text-[#f6e6c5] transition-colors hover:border-[#f2d28b] hover:bg-[#3d2e1e] sm:gap-2 sm:px-3.5 ${
                  lang === "km"
                    ? "font-khmer text-[11px] tracking-normal sm:text-[12px]"
                    : "text-[9.5px] tracking-[0.16em] uppercase sm:text-[10px] sm:tracking-[0.2em]"
                }`}
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#e6c278]" />
                <span>{t.detailModal.watchTimelineBtn}</span>
              </button>
            )}
            <div className="hidden items-center gap-3 text-[10px] tracking-[0.26em] uppercase text-[#bfa989]/75 sm:flex">
              <span>{realm.coordinates}</span>
              <span className="text-[#d6ab62]/40">•</span>
              <span className="font-khmer text-[#d6ab62]">{realm.khmerName}</span>
            </div>
          </div>
        </div>

        {/* Cinematic Hero Banner */}
        <div className="relative h-[44vh] min-h-[300px] w-full overflow-hidden">
          <img
            src={realm.dioramaImage}
            alt={tr.fullName}
            className="h-full w-full object-cover brightness-[0.78]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c09] via-[#0e0c09]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
            <p
              className={`detail-stagger text-[#d6ab62] ${
                lang === "km"
                  ? "font-khmer text-[12.5px] tracking-normal"
                  : "text-[10px] tracking-[0.32em] uppercase"
              }`}
            >
              {tr.chapterTitle}
            </p>
            <h2
              className={`detail-stagger mt-2 font-normal text-[#f5e7ce] ${
                lang === "km"
                  ? "font-khmer text-[clamp(2rem,4.4vw,3.8rem)] tracking-normal"
                  : "font-display text-[clamp(2.2rem,5vw,4.4rem)] tracking-[0.14em]"
              }`}
            >
              {tr.fullName}
            </h2>
            <p
              className={`detail-stagger mt-2 text-[#c9b391]/85 ${
                lang === "km"
                  ? "font-khmer text-[13px] tracking-normal"
                  : "text-[11px] tracking-[0.26em] uppercase"
              }`}
            >
              {tr.era}
            </p>
          </div>
        </div>

        {/* Historical Essay & Architectural Metrics */}
        <div className="grid grid-cols-1 gap-10 px-6 py-10 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p
              className={`detail-stagger leading-relaxed text-[#efe0c4] ${
                lang === "km" ? "font-khmer text-[17.5px]" : "font-editorial text-[23px]"
              }`}
            >
              {tr.lead}
            </p>
            <div className="mt-6 space-y-5">
              {tr.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={`detail-stagger leading-relaxed text-[#c9b799]/88 ${
                    lang === "km" ? "font-khmer text-[14.5px]" : "font-editorial text-[18px]"
                  }`}
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="detail-stagger rounded-xl border border-[#d6ab62]/20 bg-[#15120d] p-6">
              <p
                className={`text-[#d6ab62] ${
                  lang === "km"
                    ? "font-khmer text-[12px]"
                    : "text-[10px] tracking-[0.28em] uppercase"
                }`}
              >
                {lang === "km" ? "កំណត់ត្រាបុរាណវិទ្យា" : "ARCHAEOLOGICAL RECORD"}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-5">
                {tr.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="border-t border-[#d6ab62]/15 pt-3.5"
                  >
                    <p
                      className={`text-[#a99476] ${
                        lang === "km"
                          ? "font-khmer text-[11px]"
                          : "text-[9px] tracking-[0.26em] uppercase"
                      }`}
                    >
                      {stat.label}
                    </p>
                    <p
                      className={`mt-1.5 text-[#f1e1c4] ${
                        lang === "km"
                          ? "font-khmer text-[14px]"
                          : "font-display text-[15px] tracking-[0.08em]"
                      }`}
                    >
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Curated Visual Plates */}
        <div className="border-t border-[#d6ab62]/15 px-6 py-10 sm:px-10">
          <p
            className={`detail-stagger text-[#d6ab62] ${
              lang === "km"
                ? "font-khmer text-[13px]"
                : "text-[10px] tracking-[0.3em] uppercase"
            }`}
          >
            {t.detailModal.archivePlatesHeading}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {realm.essay.highlights.map((item, idx) => {
              const hCopy = tr.highlights[idx] ?? item;
              return (
                <div
                  key={item.title}
                  className="detail-stagger group overflow-hidden rounded-lg border border-[#d6ab62]/18 bg-[#14110c]"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={item.image}
                      alt={hCopy.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3
                      className={`text-[#f0e0c3] ${
                        lang === "km"
                          ? "font-khmer text-[14.5px]"
                          : "font-display text-[13px] tracking-[0.14em]"
                      }`}
                    >
                      {hCopy.title}
                    </h3>
                    <p
                      className={`mt-1.5 leading-snug text-[#bfa989]/85 ${
                        lang === "km" ? "font-khmer text-[12.5px]" : "font-editorial text-[15px]"
                      }`}
                    >
                      {hCopy.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
