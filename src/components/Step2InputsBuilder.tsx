"use client";

import React, { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import {
  SCENARIO_OPTIONS,
  ScenarioMultiplier,
  SimulatorInputs,
  SimulatorResults,
  TWS_TIERS,
  formatINR,
  formatIndianNumber,
  getRenewalFee,
  getVerticalPreset,
} from "@/lib/roi-model";

interface Step2InputsBuilderProps {
  inputs: SimulatorInputs;
  results: SimulatorResults;
  unlockedCard: 1 | 2 | 3;
  onUnlockCard: (card: 1 | 2 | 3) => void;
  onUpdateInputs: (patch: Partial<SimulatorInputs>) => void;
  onResetToPreset: () => void;
  onBack: () => void;
  onContinue: () => void;
}

interface NumberSliderFieldProps {
  id: string;
  label: string;
  value: number;
  inputMin: number;
  inputMax: number;
  sliderMin: number;
  sliderMax: number;
  step: number;
  prefix?: string;
  suffix?: string;
  leftCaption?: string;
  centerCaption?: string;
  rightCaption?: string;
  onChange: (val: number) => void;
}

function NumberSliderField({
  id,
  label,
  value,
  inputMin,
  inputMax,
  sliderMin,
  sliderMax,
  step,
  prefix,
  suffix,
  leftCaption,
  centerCaption,
  rightCaption,
  onChange,
}: NumberSliderFieldProps) {
  const handleNumberChange = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) {
      onChange(inputMin);
      return;
    }
    onChange(Math.min(inputMax, Math.max(0, parsed)));
  };

  const handleNumberBlur = () => {
    if (value < inputMin) {
      onChange(inputMin);
    }
  };

  const sliderValue = Math.min(sliderMax, Math.max(sliderMin, value));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-xs sm:text-sm font-bold text-slate-800 leading-snug"
        >
          {label}
        </label>

        <div className="flex items-center bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 rounded-xl px-3 py-2 w-36 shrink-0 transition-all">
          {prefix && (
            <span className="text-xs font-bold text-slate-500 mr-1 select-none">
              {prefix}
            </span>
          )}
          <input
            id={id}
            type="number"
            min={inputMin}
            max={inputMax}
            step={step}
            value={value}
            onChange={(e) => handleNumberChange(e.target.value)}
            onBlur={handleNumberBlur}
            className="w-full bg-transparent text-right text-sm font-extrabold text-slate-900 focus:outline-none tabular-nums"
          />
          {suffix && (
            <span className="text-xs font-bold text-slate-500 ml-1 select-none">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <input
        type="range"
        aria-label={`${label} slider`}
        min={sliderMin}
        max={sliderMax}
        step={step}
        value={sliderValue}
        onChange={(e) => onChange(Number(e.target.value))}
        className="roi-slider"
      />

      {(leftCaption || centerCaption || rightCaption) && (
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium gap-2">
          <span>{leftCaption}</span>
          {centerCaption && (
            <span className="text-center text-slate-500">{centerCaption}</span>
          )}
          <span>{rightCaption}</span>
        </div>
      )}
    </div>
  );
}

export function Step2InputsBuilder({
  inputs,
  results,
  unlockedCard,
  onUnlockCard,
  onUpdateInputs,
  onResetToPreset,
  onBack,
  onContinue,
}: Step2InputsBuilderProps) {
  const preset = getVerticalPreset(inputs.verticalId);
  const renewalFee = getRenewalFee(inputs.month1Fee);
  const activeScenario = SCENARIO_OPTIONS.find(
    (s) => s.multiplier === inputs.scenarioMultiplier
  );

  const card2Ref = useRef<HTMLElement | null>(null);
  const card3Ref = useRef<HTMLElement | null>(null);
  const prevUnlockedRef = useRef<number>(unlockedCard);

  useEffect(() => {
    if (unlockedCard > prevUnlockedRef.current) {
      const target = unlockedCard === 2 ? card2Ref.current : card3Ref.current;
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
      }
    }
    prevUnlockedRef.current = unlockedCard;
  }, [unlockedCard]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Intro Header & Context Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <span>Step 2 of 3</span>
              <span className="text-emerald-300">•</span>
              <span>Growth &amp; Investment Inputs</span>
            </div>
            <span className="text-xs font-bold text-slate-500">
              Card {unlockedCard} of 3
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Calibrate the numbers together.
          </h2>
          <p className="text-sm text-slate-600">
            Preloaded for{" "}
            <strong className="text-slate-900">
              {preset.emoji} {preset.name}
            </strong>{" "}
            ({inputs.duration === 3 ? "3-Month Sprint" : "1-Month Launch"})
            {inputs.clientName.trim() ? ` · ${inputs.clientName.trim()}` : ""}
            . Fill each card to unlock the next.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetToPreset}
          title="Reset sliders to selected industry defaults"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to {preset.name} Defaults</span>
        </button>
      </div>

      {/* Compact Live Preview Strip */}
      <div className="bg-slate-925 text-white rounded-2xl border border-slate-800 p-4 sm:px-6 shadow-md grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Total Cash Outlay
          </span>
          <span className="block font-display text-base sm:text-lg font-extrabold text-white mt-0.5 tabular-nums">
            {formatINR(results.totalOutlay)}
          </span>
        </div>

        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Est. Qualified Leads
          </span>
          <span className="block font-display text-base sm:text-lg font-extrabold text-white mt-0.5 tabular-nums">
            {formatIndianNumber(results.displayLeads)} leads
          </span>
        </div>

        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Projected Revenue
          </span>
          <span className="block font-display text-base sm:text-lg font-extrabold text-emerald-400 mt-0.5 tabular-nums">
            {formatINR(results.roundedGrossRevenue)}
          </span>
        </div>

        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            True Net Return (MER)
          </span>
          <span className="block font-display text-base sm:text-lg font-extrabold text-amber-300 mt-0.5 tabular-nums">
            {results.mer}x All-In
          </span>
        </div>
      </div>

      {/* Card 1: Customer Value & Monthly Ad Spend */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6 animate-cardReveal">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
              Card 1 · Unit Economics &amp; Ad Spend
            </span>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              Customer Value &amp; Platform Budget
            </h3>
          </div>

          {unlockedCard > 1 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Completed</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <div className="space-y-3">
            <NumberSliderField
              id="input-ltv"
              label="Average Customer Value (LTV)"
              value={inputs.ltv}
              inputMin={500}
              inputMax={500000}
              sliderMin={500}
              sliderMax={200000}
              step={500}
              prefix="₹"
              onChange={(ltv) => onUpdateInputs({ ltv })}
            />
            <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 px-3.5 py-2.5 text-[11px] text-amber-900 font-medium leading-relaxed">
              💡 <strong>Note:</strong> Total gross bill/fee collected per customer
              over the period (not profit/cost).
            </div>
          </div>

          <div className="space-y-3">
            <NumberSliderField
              id="input-ad-budget"
              label="Monthly Ad Budget (Meta / Google)"
              value={inputs.monthlyAdBudget}
              inputMin={5000}
              inputMax={1000000}
              sliderMin={5000}
              sliderMax={500000}
              step={1000}
              prefix="₹"
              leftCaption="₹5,000"
              centerCaption="Paid directly to ad platforms"
              rightCaption="₹5,00,000"
              onChange={(monthlyAdBudget) => onUpdateInputs({ monthlyAdBudget })}
            />
          </div>
        </div>

        {unlockedCard === 1 && (
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back: Business Profile</span>
            </button>

            <button
              type="button"
              onClick={() => onUnlockCard(2)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-extrabold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <span>Next: Agency Retainer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Card 2: TWS Agency Management & Renewal (Slides in from bottom) */}
      {unlockedCard >= 2 && (
        <section
          ref={card2Ref}
          className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-5 animate-cardReveal"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Card 2 · Agency Retainer &amp; Tier
              </span>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                TWS Month 1 Management Fee
              </h3>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              {unlockedCard > 2 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Completed</span>
                </span>
              )}

              <div className="flex items-center bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15 rounded-xl px-3 py-2 w-36 shrink-0 transition-all">
                <span className="text-xs font-bold text-slate-500 mr-1 select-none">
                  ₹
                </span>
                <input
                  id="input-tws-fee"
                  type="number"
                  aria-label="TWS Month 1 Agency Fee"
                  min={0}
                  max={200000}
                  step={1000}
                  value={inputs.month1Fee}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (Number.isNaN(parsed)) {
                      onUpdateInputs({ month1Fee: 0 });
                      return;
                    }
                    onUpdateInputs({
                      month1Fee: Math.min(200000, Math.max(0, parsed)),
                    });
                  }}
                  className="w-full bg-transparent text-right text-sm font-extrabold text-slate-900 focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Tier Quick-Select Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TWS_TIERS.map((tier) => {
              const isSelected = inputs.month1Fee === tier.month1Fee;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onUpdateInputs({ month1Fee: tier.month1Fee })}
                  aria-pressed={isSelected}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-925 text-white border-slate-925 shadow-sm"
                      : "bg-slate-50/80 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-extrabold">
                      {tier.name}
                    </span>
                    <span
                      className={`text-xs font-extrabold ${
                        isSelected ? "text-emerald-400" : "text-emerald-700"
                      }`}
                    >
                      {tier.priceLabel}
                    </span>
                  </div>
                  <span
                    className={`block text-[11px] mt-1 ${
                      isSelected ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    Renewal M2–M3: {formatINR(tier.renewalFee)}/mo
                  </span>
                </button>
              );
            })}
          </div>

          <input
            type="range"
            aria-label="TWS Month 1 Agency Fee slider"
            min={5000}
            max={100000}
            step={1000}
            value={Math.min(100000, Math.max(5000, inputs.month1Fee))}
            onChange={(e) =>
              onUpdateInputs({ month1Fee: Number(e.target.value) })
            }
            className="roi-slider"
          />

          {/* Renewal Rate Toggle */}
          <label className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3.5 cursor-pointer select-none">
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-bold text-slate-800">
                Apply Months 2–3 Renewal Rate
              </span>
              <span className="block text-xs text-slate-500 font-medium mt-0.5">
                {inputs.applyRenewal
                  ? `M1: ${formatINR(inputs.month1Fee)} → M2 & M3: ${formatINR(renewalFee)}/mo`
                  : `Flat ${formatINR(inputs.month1Fee)}/mo across all months`}
                {inputs.duration === 1 &&
                  " (active when 3-Month Sprint is chosen)"}
              </span>
            </div>

            <div className="relative inline-flex items-center shrink-0">
              <input
                type="checkbox"
                checked={inputs.applyRenewal}
                onChange={(e) =>
                  onUpdateInputs({ applyRenewal: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-emerald-600 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 shadow-inner" />
            </div>
          </label>

          {unlockedCard === 2 && (
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                Next: Set Cost Per Lead &amp; Closing Scenario
              </span>

              <button
                type="button"
                onClick={() => onUnlockCard(3)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-extrabold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <span>Next: Conversion &amp; Scenario</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Card 3: Lead Cost, Closing Rate & Execution Scenario (Slides in from bottom) */}
      {unlockedCard >= 3 && (
        <section
          ref={card3Ref}
          className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6 animate-cardReveal"
        >
          <div className="border-b border-slate-100 pb-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
              Card 3 · Funnel Efficiency &amp; Closing Power
            </span>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              Lead Cost &amp; Sales Conversion
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <NumberSliderField
              id="input-cpl"
              label="Estimated Cost Per Lead (CPL)"
              value={inputs.cpl}
              inputMin={20}
              inputMax={5000}
              sliderMin={20}
              sliderMax={2500}
              step={10}
              prefix="₹"
              leftCaption="₹20"
              centerCaption="TWS targeted lead acquisition cost"
              rightCaption="₹2,500"
              onChange={(cpl) => onUpdateInputs({ cpl })}
            />

            <NumberSliderField
              id="input-closing-rate"
              label="Lead-to-Customer Closing Rate (%)"
              value={inputs.closingRate}
              inputMin={1}
              inputMax={60}
              sliderMin={1}
              sliderMax={50}
              step={0.5}
              suffix="%"
              leftCaption="1%"
              centerCaption="Leads converted into paying clients"
              rightCaption="50%"
              onChange={(closingRate) => onUpdateInputs({ closingRate })}
            />
          </div>

          {/* Sales Execution Scenario */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-800">
                Sales Execution Scenario
              </span>
              <span className="text-xs font-bold text-emerald-700">
                {activeScenario?.badgeText} · Effective Closing:{" "}
                {results.effectiveClosingRate.toFixed(1)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SCENARIO_OPTIONS.map((scenario) => {
                const isSelected =
                  inputs.scenarioMultiplier === scenario.multiplier;
                return (
                  <button
                    key={scenario.multiplier}
                    type="button"
                    onClick={() =>
                      onUpdateInputs({
                        scenarioMultiplier:
                          scenario.multiplier as ScenarioMultiplier,
                      })
                    }
                    aria-pressed={isSelected}
                    className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : "border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    <span className="block font-display text-xs sm:text-sm font-extrabold">
                      {scenario.label}
                    </span>
                    <span
                      className={`block text-[11px] font-semibold mt-0.5 ${
                        isSelected ? "text-emerald-100" : "text-slate-500"
                      }`}
                    >
                      {scenario.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2 Completion CTA */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back: Business Profile</span>
            </button>

            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-extrabold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <span>Generate ROI Projection &amp; Blueprint</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
