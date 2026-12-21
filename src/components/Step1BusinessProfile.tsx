"use client";

import React, { useEffect, useRef } from "react";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  CampaignDuration,
  VERTICAL_PRESETS,
  VerticalId,
  formatINR,
  getVerticalPreset,
} from "@/lib/roi-model";

interface Step1BusinessProfileProps {
  clientName: string;
  duration: CampaignDuration;
  verticalId: VerticalId;
  unlockedCard: 1 | 2;
  onUnlockCard2: () => void;
  onClientNameChange: (name: string) => void;
  onDurationChange: (duration: CampaignDuration) => void;
  onSelectVertical: (id: VerticalId) => void;
  onContinue: () => void;
}

const VERTICAL_DESCRIPTIONS: Record<VerticalId, string> = {
  gym: "5km hyperlocal ads, transformation reels & 3-day VIP trial passes",
  retail: "Catalog hook reels, seasonal campaigns & showroom walk-in offers",
  coaching: "High-intent search ads, parent/student hooks & demo class bookings",
  clinic: "Treatment search ads, doctor-led videos & patient show-up follow-ups",
  custom: "Full-funnel local Meta & Google engine tailored to your core offer",
};

export function Step1BusinessProfile({
  clientName,
  duration,
  verticalId,
  unlockedCard,
  onUnlockCard2,
  onClientNameChange,
  onDurationChange,
  onSelectVertical,
  onContinue,
}: Step1BusinessProfileProps) {
  const activePreset = getVerticalPreset(verticalId);
  const card2Ref = useRef<HTMLElement | null>(null);
  const prevUnlockedRef = useRef<number>(unlockedCard);

  useEffect(() => {
    if (unlockedCard === 2 && prevUnlockedRef.current < 2) {
      setTimeout(() => {
        card2Ref.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 60);
    }
    prevUnlockedRef.current = unlockedCard;
  }, [unlockedCard]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      {/* Intro Hero */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            <span>Step 1 of 3</span>
            <span className="text-emerald-300">•</span>
            <span>Business Profile</span>
          </div>

          <span className="text-xs font-bold text-slate-500">
            Card {unlockedCard} of 2
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Who are we modeling growth for?
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {unlockedCard === 1
            ? "First, enter the client name and choose your campaign horizon."
            : "Great! Now choose the industry vertical to preload calibrated benchmarks."}
        </p>
      </div>

      {/* Card 1: Client Name & Campaign Horizon */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6 transition-all">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 block">
              Card 1 · Client &amp; Timeline
            </span>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              Business Identity &amp; Campaign Horizon
            </h3>
          </div>

          {unlockedCard > 1 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Completed</span>
            </span>
          )}
        </div>

        {/* Client Name */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="step1-client-name"
              className="text-xs font-extrabold uppercase tracking-wider text-slate-700"
            >
              Client or Business Name
            </label>
            <span className="text-[11px] font-medium text-slate-400">
              Optional · Personalizes pitch &amp; PDF
            </span>
          </div>

          <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-2xl px-4 py-3.5 transition-all">
            <Building2 className="w-5 h-5 text-emerald-600 shrink-0 mr-3" />
            <input
              id="step1-client-name"
              type="text"
              value={clientName}
              onChange={(e) => onClientNameChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && unlockedCard === 1) {
                  e.preventDefault();
                  onUnlockCard2();
                }
              }}
              placeholder="e.g., Apex Fitness Club, Mehta Dental Care, Urban Styles"
              className="w-full bg-transparent text-sm sm:text-base font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none"
            />
          </div>
        </div>

        {/* Campaign Duration */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Campaign Horizon
            </span>
          </div>

          <div
            role="group"
            aria-label="Campaign Duration"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <button
              type="button"
              onClick={() => onDurationChange(1)}
              aria-pressed={duration === 1}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                duration === 1
                  ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/15 shadow-xs"
                  : "border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm sm:text-base font-extrabold text-slate-900">
                  1-Month Launch
                </span>
                {duration === 1 && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Quick initial test of ad creative velocity, CPL &amp; front-desk closing.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onDurationChange(3)}
              aria-pressed={duration === 3}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                duration === 3
                  ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/15 shadow-xs"
                  : "border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm sm:text-base font-extrabold text-slate-900">
                    3-Month Sprint
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white">
                    Recommended
                  </span>
                </div>
                {duration === 3 && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Compounding optimization + discounted Months 2–3 agency renewal rates.
              </p>
            </button>
          </div>
        </div>

        {/* Card 1 Next Trigger */}
        {unlockedCard === 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              Next: Pick your business vertical
            </span>
            <button
              type="button"
              onClick={onUnlockCard2}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-extrabold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <span>Next: Select Industry</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Card 2: Select Business Vertical (Slides in from bottom after Card 1) */}
      {unlockedCard >= 2 && (
        <section
          ref={card2Ref}
          className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-5 animate-cardReveal"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                Card 2 · Business Category
              </span>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                Select Industry Vertical
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose the closest local business model to preload calibrated benchmarks
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold self-start sm:self-auto shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{activePreset.name}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {VERTICAL_PRESETS.map((preset) => {
              const isSelected = preset.id === verticalId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectVertical(preset.id)}
                  aria-pressed={isSelected}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    preset.id === "custom" ? "sm:col-span-2" : ""
                  } ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/15 shadow-xs"
                      : "border-slate-200 bg-white hover:bg-slate-50/80 hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 border transition-colors ${
                      isSelected
                        ? "bg-emerald-600/10 border-emerald-400/50"
                        : "bg-slate-100 border-slate-200/80"
                    }`}
                  >
                    <span aria-hidden="true">{preset.emoji}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display text-sm font-extrabold ${
                          isSelected ? "text-emerald-950" : "text-slate-900"
                        }`}
                      >
                        {preset.name}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      {VERTICAL_DESCRIPTIONS[preset.id]}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/70">
                        LTV {formatINR(preset.ltv)}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/70">
                        ~{formatINR(preset.cpl)} CPL
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/70">
                        {preset.closingRate}% Close
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Step 1 Completion CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Next: Fine-tune budget, agency retainer &amp; sales closing rate
              </span>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-extrabold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <span>Continue to Growth Inputs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
