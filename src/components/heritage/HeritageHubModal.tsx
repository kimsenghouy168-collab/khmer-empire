"use client";

import React, { useEffect } from "react";
import {
  X,
  Map,
  ShieldCheck,
  Layers,
  Award,
  Sun,
  MessageSquareText,
} from "lucide-react";
import { HeritageTabId } from "@/data/heritagePlatformData";
import { MonumentId } from "@/data/monumentExpeditions";
import { Language } from "@/lib/i18n";
import { khmerAudio } from "@/lib/audioEngine";
import EmpireMapModule from "@/components/heritage/EmpireMapModule";
import RepatriationGalleryModule from "@/components/heritage/RepatriationGalleryModule";
import TimeWindowDecoderModule from "@/components/heritage/TimeWindowDecoderModule";
import HeritageQuizModule from "@/components/heritage/HeritageQuizModule";
import EquinoxVisitorModule from "@/components/heritage/EquinoxVisitorModule";
import HistorianCarverModule from "@/components/heritage/HistorianCarverModule";

interface HeritageHubModalProps {
  activeTab: HeritageTabId | null;
  lang: Language;
  onSelectTab: (tab: HeritageTabId) => void;
  onToggleLang: () => void;
  onOpen3DMonument: (id: MonumentId) => void;
  onClose: () => void;
}

const TABS: {
  id: HeritageTabId;
  icon: React.ComponentType<{ className?: string }>;
  km: string;
  en: string;
  shortKm: string;
  shortEn: string;
}[] = [
  {
    id: "map",
    icon: Map,
    km: "០១. ផែនទីចក្រភព",
    en: "01. Empire Map",
    shortKm: "ផែនទី",
    shortEn: "Map",
  },
  {
    id: "repatriation",
    icon: ShieldCheck,
    km: "០២. រតនសម្បត្តិវិលត្រឡប់",
    en: "02. Returning Home",
    shortKm: "វិលត្រឡប់",
    shortEn: "Treasures",
  },
  {
    id: "decoder",
    icon: Layers,
    km: "០៣. អតីតកាល & ចម្លាក់",
    en: "03. Then vs. Now",
    shortKm: "អតីតកាល",
    shortEn: "Then/Now",
  },
  {
    id: "quiz",
    icon: Award,
    km: "០៤. ល្បងប្រាជ្ញា & កាត 9:16",
    en: "04. Quiz & Card",
    shortKm: "ល្បងប្រាជ្ញា",
    shortEn: "Quiz",
  },
  {
    id: "equinox",
    icon: Sun,
    km: "០៥. សមរាត្រី & ទេសចរណ៍",
    en: "05. Equinox & Visit",
    shortKm: "សមរាត្រី",
    shortEn: "Equinox",
  },
  {
    id: "historian",
    icon: MessageSquareText,
    km: "០៦. អ្នកប្រវត្តិសាស្ត្រ & សិលាចារឹក",
    en: "06. Historian & Stele",
    shortKm: "សួរចម្លើយ",
    shortEn: "Historian",
  },
];

export default function HeritageHubModal({
  activeTab,
  lang,
  onSelectTab,
  onToggleLang,
  onOpen3DMonument,
  onClose,
}: HeritageHubModalProps) {
  const isKm = lang === "km";

  useEffect(() => {
    if (!activeTab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#080706]/95 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Khmer Empire Interactive Heritage Hub"
    >
      {/* Top Sticky Portal Header */}
      <div className="shrink-0 border-b border-[#d6ab62]/20 bg-[#100d09]/95 px-3 py-3 sm:px-6 sm:py-3.5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <svg
              viewBox="0 0 36 36"
              className="h-5 w-5 shrink-0 text-[#e6be72]"
              aria-hidden="true"
            >
              <polygon
                points="18,3 23,13 33,18 23,23 18,33 13,23 3,18 13,13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <circle cx="18" cy="18" r="2.2" fill="currentColor" />
            </svg>
            <div className="min-w-0">
              <p
                className={`truncate text-[#f6e8cc] ${
                  isKm
                    ? "font-khmer text-[14px] font-medium sm:text-[15.5px]"
                    : "font-display text-[12px] tracking-[0.22em] uppercase sm:text-[14px]"
                }`}
              >
                {isKm
                  ? "មជ្ឈមណ្ឌលបេតិកភណ្ឌចក្រភពខ្មែរ"
                  : "KHMER EMPIRE HERITAGE HUB"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(1.1);
                onToggleLang();
              }}
              className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/35 bg-[#18120c] px-2.5 py-1 text-[10.5px] transition-colors hover:border-[#f0c97a]"
            >
              <span className={`font-khmer ${isKm ? "font-medium text-[#fff0cf]" : "text-[#bfa886]/50"}`}>
                ខ្មែរ
              </span>
              <span className="text-[#d6ab62]/35">|</span>
              <span className={`font-display ${!isKm ? "font-medium text-[#fff0cf]" : "text-[#bfa886]/50"}`}>
                EN
              </span>
            </button>

            {/* Close to 3D Museum */}
            <button
              type="button"
              onClick={() => {
                khmerAudio.playHoverChime(0.92);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-full border border-[#d6ab62]/40 bg-[#1e170e] px-3 py-1.5 text-[#f4e2be] transition-colors hover:border-[#f0c97a] hover:bg-[#2c2011]"
            >
              <X className="h-3.5 w-3.5" />
              <span
                className={`hidden sm:inline ${
                  isKm ? "font-khmer text-[12px]" : "font-display text-[10px] tracking-[0.18em] uppercase"
                }`}
              >
                {isKm ? "ត្រឡប់ទៅសារមន្ទីរ 3D" : "Back to 3D"}
              </span>
            </button>
          </div>
        </div>

        {/* 6-Module Horizontally Scrollable Tab Strip */}
        <div className="mx-auto mt-3 flex max-w-7xl gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  khmerAudio.playHoverChime(1.06);
                  onSelectTab(tab.id);
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 transition-all sm:px-3.5 ${
                  active
                    ? "border-[#f0c97a] bg-[#2e2111] text-[#fff1d4] shadow-[0_0_18px_rgba(230,190,114,0.2)]"
                    : "border-[#d6ab62]/20 bg-[#15110c] text-[#cbb89a]/75 hover:border-[#d6ab62]/50 hover:text-[#f2e2c4]"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[#f2cd82]" : "text-[#bfa886]/70"}`} />
                <span
                  className={`whitespace-nowrap ${
                    isKm
                      ? "font-khmer text-[11.5px] sm:text-[12px]"
                      : "font-display text-[10px] tracking-[0.14em] uppercase"
                  }`}
                >
                  <span className="sm:hidden">{isKm ? tab.shortKm : tab.shortEn}</span>
                  <span className="hidden sm:inline">{isKm ? tab.km : tab.en}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Content Viewport (with touch-auto + user-select enabled for mobile scrolling & inputs!) */}
      <div className="museum-scroll flex-1 touch-auto select-text overflow-y-auto px-3 py-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-7">
        <div className="mx-auto max-w-7xl">
          {activeTab === "map" && (
            <EmpireMapModule
              lang={lang}
              onOpen3DMonument={(id) => {
                onClose();
                onOpen3DMonument(id);
              }}
            />
          )}
          {activeTab === "repatriation" && (
            <RepatriationGalleryModule lang={lang} />
          )}
          {activeTab === "decoder" && (
            <TimeWindowDecoderModule
              lang={lang}
              onOpen3DMonument={(id) => {
                onClose();
                onOpen3DMonument(id);
              }}
            />
          )}
          {activeTab === "quiz" && <HeritageQuizModule lang={lang} />}
          {activeTab === "equinox" && (
            <EquinoxVisitorModule
              lang={lang}
              onOpen3DMonument={(id) => {
                onClose();
                onOpen3DMonument(id);
              }}
            />
          )}
          {activeTab === "historian" && (
            <HistorianCarverModule
              lang={lang}
              onJumpTab={(nextTab) => onSelectTab(nextTab)}
              onOpen3DMonument={(id) => {
                onClose();
                onOpen3DMonument(id);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
