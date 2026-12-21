"use client";

import React from "react";
import { CheckCircle2, Megaphone, PhoneCall, Sparkles } from "lucide-react";
import {
  SimulatorInputs,
  SimulatorResults,
  formatCompactNetBadge,
  formatINR,
  formatINRSigned,
  formatIndianNumber,
  getVerticalPreset,
} from "@/lib/roi-model";

interface ProjectionsDashboardProps {
  inputs: SimulatorInputs;
  results: SimulatorResults;
}

export function ProjectionsDashboard({
  inputs,
  results,
}: ProjectionsDashboardProps) {
  const preset = getVerticalPreset(inputs.verticalId);
  const bannerPhase =
    results.months === 3 ? "3-MONTH GROWTH SPRINT" : "1-MONTH LAUNCH PHASE";
  const isPositiveSurplus = results.netSurplus > 0;

  return (
    <div className="space-y-5">
      {/* Top Dark Banner Bar */}
      <div className="bg-slate-925 text-white rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm border border-slate-800">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 animate-pulse" />
          <span className="text-slate-300 font-medium">
            Showing Cumulative Projections For:
          </span>
          <span className="font-display font-extrabold text-amber-300 tracking-wide">
            {bannerPhase}
          </span>
        </div>

        <span className="text-xs font-semibold text-slate-400">
          All figures in INR (₹)
        </span>
      </div>

      {/* 6 KPI Cards (3 x 2 Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 print-break-inside-avoid">
        {/* 1. TOTAL LEADS GENERATED */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 leading-snug">
              TOTAL LEADS GENERATED
            </span>
            <span className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-sm shrink-0">
              👥
            </span>
          </div>

          <div className="mt-3">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums tracking-tight">
              {formatIndianNumber(results.displayLeads)}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              At{" "}
              <strong className="text-slate-700">
                {formatINR(inputs.cpl)}
              </strong>{" "}
              / qualified lead
            </p>
          </div>
        </div>

        {/* 2. NEW CUSTOMERS CLOSED */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 leading-snug">
              NEW CUSTOMERS CLOSED
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-sm shrink-0">
              🤝
            </span>
          </div>

          <div className="mt-3">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums tracking-tight">
              {results.displayCustomers}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              At{" "}
              <strong className="text-slate-700">
                {results.effectiveClosingRate.toFixed(1)}%
              </strong>{" "}
              conversion rate
            </p>
          </div>
        </div>

        {/* 3. PROJECTED GROSS REVENUE */}
        <div className="bg-emerald-600 text-white rounded-2xl border border-emerald-500 shadow-md p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100 leading-snug">
              PROJECTED GROSS REVENUE
            </span>
            <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-sm shrink-0">
              💰
            </span>
          </div>

          <div className="mt-3">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums tracking-tight">
              {formatINR(results.roundedGrossRevenue)}
            </div>
            <p className="text-xs text-emerald-100 mt-1.5">
              Avg.{" "}
              <strong className="text-white">
                {formatINR(results.monthlyAvgRevenue)}
              </strong>{" "}
              / month
            </p>
          </div>
        </div>

        {/* 4. TOTAL CASH OUTLAY */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 leading-snug">
              TOTAL CASH OUTLAY
            </span>
            <span className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-sm shrink-0">
              🧾
            </span>
          </div>

          <div className="mt-3">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums tracking-tight">
              {formatINR(results.totalOutlay)}
            </div>
            <p className="text-xs text-slate-600 mt-1.5 leading-snug">
              <strong>{formatINR(results.totalAdSpend)}</strong> Ads +{" "}
              <strong>{formatINR(results.totalTwsFee)}</strong> TWS{" "}
              <span className="text-slate-400">(+18% GST)</span>
            </p>
          </div>
        </div>

        {/* 5. AD PLATFORM ROAS */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 leading-snug">
              AD PLATFORM ROAS
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600 shrink-0">
              Rev ÷ Ads
            </span>
          </div>

          <div className="mt-3">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums tracking-tight">
              {results.adRoas}x
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Return on{" "}
              <strong className="text-slate-700">
                {formatINR(results.totalAdSpend)}
              </strong>{" "}
              ad spend
            </p>
          </div>
        </div>

        {/* 6. TRUE NET RETURN (MER) */}
        <div className="bg-slate-925 text-white rounded-2xl border border-slate-800 shadow-md p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 leading-snug">
              TRUE NET RETURN (MER)
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-[10px] font-bold text-amber-300 shrink-0">
              All-In ROI
            </span>
          </div>

          <div className="mt-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums tracking-tight">
                {results.mer}x
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                  results.netSurplus >= 0
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                }`}
              >
                {formatCompactNetBadge(results.netSurplus)}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Revenue ÷ (Ad Spend + TWS Fee)
            </p>
          </div>
        </div>
      </div>

      {/* Investment vs. Projected Return Breakdown Card */}
      <section
        aria-label="Investment vs. Projected Return Breakdown"
        className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-5 print-break-inside-avoid"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
              Investment vs. Projected Return Breakdown
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Transparent comparison of total cash invested against projected
              top-line revenue
            </p>
          </div>

          {/* 3 Legend Pills */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Ad Spend
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-slate-925" />
              TWS Fee
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Gross Revenue
            </span>
          </div>
        </div>

        {/* 3 Comparison Bars */}
        <div className="space-y-4">
          {/* Row 1: Total Cash Outlay */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700">
                Total Cash Outlay (Ad Spend + TWS Retainer)
              </span>
              <span className="font-extrabold text-slate-900 tabular-nums">
                {formatINR(results.totalOutlay)}{" "}
                <span className="font-semibold text-slate-500">
                  ({formatINR(results.totalAdSpend)} Ads +{" "}
                  {formatINR(results.totalTwsFee)} TWS)
                </span>
              </span>
            </div>

            <div className="w-full h-8 rounded-xl bg-slate-100 overflow-hidden p-0.5">
              <div
                className="funnel-bar h-full rounded-lg overflow-hidden flex"
                style={{ width: `${results.outlayBarPercent}%` }}
              >
                {results.adSharePercent > 0 && (
                  <div
                    className="h-full bg-amber-500 flex items-center justify-center text-[10px] font-extrabold text-slate-950 px-1.5 truncate"
                    style={{ width: `${results.adSharePercent}%` }}
                    title={`Ad Spend: ${formatINR(results.totalAdSpend)}`}
                  >
                    {(results.outlayBarPercent * results.adSharePercent) / 100 >= 7
                      ? "Ads"
                      : ""}
                  </div>
                )}
                {results.twsSharePercent > 0 && (
                  <div
                    className="h-full bg-slate-925 flex items-center justify-center text-[10px] font-extrabold text-white px-1.5 truncate"
                    style={{ width: `${results.twsSharePercent}%` }}
                    title={`TWS Fee: ${formatINR(results.totalTwsFee)}`}
                  >
                    {(results.outlayBarPercent * results.twsSharePercent) / 100 >= 7
                      ? "TWS"
                      : ""}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Projected Gross Revenue Generated */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-emerald-700">
                Projected Gross Revenue Generated
              </span>
              <span className="font-extrabold text-emerald-700 tabular-nums">
                {formatINR(results.roundedGrossRevenue)}
              </span>
            </div>

            <div className="w-full h-8 rounded-xl bg-slate-100 overflow-hidden p-0.5">
              <div
                className="funnel-bar h-full rounded-lg bg-emerald-600 flex items-center px-3 text-[11px] font-bold text-white whitespace-nowrap overflow-hidden"
                style={{ width: `${results.revenueBarPercent}%` }}
              >
                {results.revenueBarPercent >= 25
                  ? "Top-Line Revenue Generated"
                  : ""}
              </div>
            </div>
          </div>

          {/* Row 3: Net Surplus After Marketing & Agency Cost */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700">
                Net Surplus After Marketing &amp; Agency Cost
              </span>
              <span
                className={`font-extrabold tabular-nums ${
                  results.netSurplus >= 0
                    ? "text-teal-700"
                    : "text-rose-600"
                }`}
              >
                {formatINRSigned(results.netSurplus)}
              </span>
            </div>

            <div className="w-full h-8 rounded-xl bg-slate-100 overflow-hidden p-0.5">
              {isPositiveSurplus ? (
                <div
                  className="funnel-bar h-full rounded-lg bg-gradient-to-r from-teal-600 to-emerald-500 flex items-center px-3 text-[11px] font-bold text-white whitespace-nowrap overflow-hidden"
                  style={{ width: `${results.surplusBarPercent}%` }}
                >
                  {results.surplusBarPercent >= 28
                    ? "Net Contribution Before COGS"
                    : ""}
                </div>
              ) : (
                <div className="funnel-bar h-full w-2.5 rounded-lg bg-rose-500" />
              )}
            </div>
          </div>
        </div>

        {/* 3-Step Funnel Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-center">
            <span className="block text-[11px] font-bold text-slate-500">
              1. Targeted Clicks
            </span>
            <span className="block font-display text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
              ~{formatIndianNumber(results.targetedClicks)}
            </span>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-3 text-center">
            <span className="block text-[11px] font-bold text-emerald-800">
              2. Qualified Leads
            </span>
            <span className="block font-display text-lg font-extrabold text-emerald-700 mt-0.5 tabular-nums">
              {formatIndianNumber(results.displayLeads)}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-center">
            <span className="block text-[11px] font-bold text-slate-500">
              3. Closed Clients
            </span>
            <span className="block font-display text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {results.displayCustomers}
            </span>
          </div>
        </div>
      </section>

      {/* TWS Marketing Strategy Blueprint Card */}
      <section
        aria-label="TWS Marketing Strategy Blueprint"
        className="bg-slate-925 text-white rounded-3xl border border-slate-800 shadow-lg p-6 sm:p-8 space-y-6 print-break-inside-avoid"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/90 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-lg shrink-0">
              ⚡
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight">
                TWS Marketing Strategy Blueprint
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                2-stage acquisition &amp; closing playbook tailored for{" "}
                <span className="text-slate-200 font-semibold">{preset.name}</span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-850 border border-slate-700/80 text-[11px] font-bold text-slate-300 self-start sm:self-auto shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Full-Funnel Execution</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* STAGE 01 · TOP OF FUNNEL */}
          <div className="rounded-2xl bg-slate-850/90 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  01 · TOP OF FUNNEL
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <Megaphone className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h4 className="font-display text-base font-extrabold text-white">
                  Ads, GMB &amp; Hook Videos
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Traffic capture &amp; local discovery engine
                </p>
              </div>

              <ul className="space-y-2.5">
                {preset.topFunnelPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-800/90 flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Outcome
              </span>
              <span className="text-xs font-bold text-emerald-300 text-right">
                {preset.topFunnelOutcome}
              </span>
            </div>
          </div>

          {/* STAGE 02 · BOTTOM OF FUNNEL */}
          <div className="rounded-2xl bg-slate-850/90 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  02 · BOTTOM OF FUNNEL
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                  <PhoneCall className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h4 className="font-display text-base font-extrabold text-white">
                  15-Min Follow-Up &amp; Offer Hooks
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Lead qualification &amp; walk-in conversion engine
                </p>
              </div>

              <ul className="space-y-2.5">
                {preset.bottomFunnelPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-800/90 flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Outcome
              </span>
              <span className="text-xs font-bold text-amber-300 text-right">
                {preset.bottomFunnelOutcome}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
