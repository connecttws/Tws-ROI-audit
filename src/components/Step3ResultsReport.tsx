"use client";

import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, Download, Loader2, RotateCcw } from "lucide-react";
import {
  CampaignDuration,
  SCENARIO_OPTIONS,
  ScenarioMultiplier,
  SimulatorInputs,
  SimulatorResults,
  getVerticalPreset,
} from "@/lib/roi-model";
import { downloadSimulationReport } from "@/lib/report-download";
import { ProjectionsDashboard } from "@/components/ProjectionsDashboard";
import { ExecutivePitchCard } from "@/components/ExecutivePitchCard";

interface Step3ResultsReportProps {
  inputs: SimulatorInputs;
  results: SimulatorResults;
  saveStatus: "idle" | "saving" | "saved" | "error";
  savedCreatedAt?: string;
  onUpdateInputs: (patch: Partial<SimulatorInputs>) => void;
  onBackToInputs: () => void;
  onStartOver: () => void;
}

export function Step3ResultsReport({
  inputs,
  results,
  saveStatus,
  savedCreatedAt,
  onUpdateInputs,
  onBackToInputs,
  onStartOver,
}: Step3ResultsReportProps) {
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const preset = getVerticalPreset(inputs.verticalId);

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      await downloadSimulationReport(inputs, savedCreatedAt);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      {/* Top Executive Report Bar & Live Client Presentation Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <span>Step 3 of 3</span>
              <span className="text-emerald-300">•</span>
              <span>Executive ROI Projection &amp; Blueprint</span>
            </div>

            {saveStatus === "saving" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 no-print">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Saving...</span>
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 no-print">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Saved</span>
              </span>
            )}
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {inputs.clientName.trim()
              ? `${inputs.clientName.trim()} — Growth & ROI Report`
              : `${preset.emoji} ${preset.name} — Growth & ROI Report`}
          </h2>
        </div>

        {/* Live Switchers for Client Meeting Presentation */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0 no-print">
          {/* Quick Duration Toggle */}
          <div
            role="group"
            aria-label="Report Duration Switcher"
            className="inline-flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-xs"
          >
            {([1, 3] as CampaignDuration[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdateInputs({ duration: m })}
                aria-pressed={inputs.duration === m}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  inputs.duration === m
                    ? "bg-slate-925 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {m === 1 ? "1 Month" : "3-Month Sprint"}
              </button>
            ))}
          </div>

          {/* Quick Scenario Toggle */}
          <div
            role="group"
            aria-label="Report Scenario Switcher"
            className="inline-flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-xs"
          >
            {SCENARIO_OPTIONS.map((scenario) => {
              const active = inputs.scenarioMultiplier === scenario.multiplier;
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
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {scenario.multiplier.toFixed(1)}x
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isDownloadingPdf}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            title="Download Report PDF"
          >
            {isDownloadingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{isDownloadingPdf ? "Generating..." : "Download PDF"}</span>
          </button>

          <button
            type="button"
            onClick={onBackToInputs}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Edit Inputs</span>
          </button>
        </div>
      </div>

      {/* Main Projections + Strategy Blueprint */}
      <ProjectionsDashboard inputs={inputs} results={results} />

      {/* Executive Pitch Summary & Copy/WhatsApp/Download/PDF Actions */}
      <ExecutivePitchCard
        inputs={inputs}
        results={results}
        createdAt={savedCreatedAt}
      />

      {/* Footer Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 no-print">
        <button
          type="button"
          onClick={onBackToInputs}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-sm font-bold shadow-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Adjust Sliders &amp; Assumptions</span>
        </button>

        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-925 hover:bg-slate-800 text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Start New Client Simulation</span>
        </button>
      </div>
    </div>
  );
}
