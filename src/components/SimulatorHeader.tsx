"use client";

import React from "react";
import { Check, RotateCcw } from "lucide-react";

export type SimulatorStep = 1 | 2 | 3;

interface SimulatorHeaderProps {
  currentStep: SimulatorStep;
  maxVisitedStep: SimulatorStep;
  onSelectStep: (step: SimulatorStep) => void;
  onStartOver: () => void;
  onLogoDoubleClick: () => void;
  clientName: string;
}

const STEPS: Array<{ step: SimulatorStep; label: string; shortLabel: string }> = [
  { step: 1, label: "Business Profile", shortLabel: "Profile" },
  { step: 2, label: "Growth Inputs", shortLabel: "Inputs" },
  { step: 3, label: "ROI Blueprint", shortLabel: "Report" },
];

export function SimulatorHeader({
  currentStep,
  maxVisitedStep,
  onSelectStep,
  onStartOver,
  onLogoDoubleClick,
  clientName,
}: SimulatorHeaderProps) {
  return (
    <header className="roi-header sticky top-0 z-30 bg-slate-925/95 backdrop-blur-md text-white border-b border-slate-800 shadow-md no-print">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Left Brand Block */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onDoubleClick={onLogoDoubleClick}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-slate-900 border border-emerald-400/30 flex items-center justify-center font-display font-extrabold text-white text-xs tracking-wider shadow-sm shrink-0 cursor-pointer hover:brightness-110 transition select-none"
              title="TWS Client ROI Simulator"
            >
              TWS
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white leading-tight">
                  TWS{" "}
                  <span className="text-slate-400 font-semibold">
                    — Client ROI Simulator
                  </span>
                </h1>
                {clientName.trim() && (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 truncate max-w-[180px]">
                    {clientName.trim()}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                Predictive Lead, Cash Outlay &amp; Revenue Growth Model
              </p>
            </div>
          </div>

          {currentStep > 1 && (
            <button
              type="button"
              onClick={onStartOver}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>New</span>
            </button>
          )}
        </div>

        {/* Right: Clean 3-Step Navigation */}
        <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0">
          <nav
            aria-label="Simulator Steps"
            className="flex items-center bg-slate-850 p-1 rounded-xl border border-slate-800 w-full md:w-auto"
          >
            {STEPS.map((item) => {
              const isCurrent = item.step === currentStep;
              const isCompleted = item.step < currentStep;
              const isReachable = item.step <= maxVisitedStep;

              return (
                <button
                  key={item.step}
                  type="button"
                  disabled={!isReachable}
                  onClick={() => isReachable && onSelectStep(item.step)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isCurrent
                      ? "bg-emerald-600 text-white shadow-sm cursor-default"
                      : isReachable
                        ? "text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer"
                        : "text-slate-500 cursor-not-allowed opacity-60"
                  }`}
                >
                  <span
                    className={`w-4.5 h-4.5 rounded-full text-[10px] font-extrabold inline-flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? "bg-white/20 text-white"
                        : isCompleted
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    ) : (
                      item.step
                    )}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {currentStep > 1 && (
            <button
              type="button"
              onClick={onStartOver}
              title="Start a new client simulation"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Over</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
