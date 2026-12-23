"use client";

import React, { useState } from "react";
import { Check, Copy, Download, FileText, Loader2, MessageSquare, Printer } from "lucide-react";
import {
  SimulatorInputs,
  SimulatorResults,
  buildPitchSummaryText,
  formatINR,
  formatIndianNumber,
  getVerticalPreset,
} from "@/lib/roi-model";
import { downloadSimulationReport } from "@/lib/report-download";

interface ExecutivePitchCardProps {
  inputs: SimulatorInputs;
  results: SimulatorResults;
  createdAt?: string;
}

export function ExecutivePitchCard({
  inputs,
  results,
  createdAt,
}: ExecutivePitchCardProps) {
  const [showCopiedToast, setShowCopiedToast] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const preset = getVerticalPreset(inputs.verticalId);
  const durationPhrase =
    results.months === 3 ? "3-Month Sprint" : "1-Month Launch Campaign";
  const businessLabel = inputs.clientName.trim() || "your business";

  const handleCopyPitch = async () => {
    const pitchText = buildPitchSummaryText(inputs, results);
    try {
      await navigator.clipboard.writeText(pitchText);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 3000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = pitchText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 3000);
    }
  };

  const handleWhatsAppShare = () => {
    const pitchText = buildPitchSummaryText(inputs, results);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(pitchText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <>
      <section
        aria-label="Executive Client Pitch Summary"
        className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 print-break-inside-avoid"
      >
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                Executive Client Pitch Summary
              </span>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                Ready for WhatsApp, Email &amp; Client Proposal
              </h3>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 self-start sm:self-auto shrink-0">
            <span>{preset.emoji}</span>
            <span>{preset.name}</span>
            <span className="text-slate-300">•</span>
            <span>{durationPhrase}</span>
          </span>
        </div>

        {/* 3-Column Scannable Snapshot */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Total Cash Outlay
            </span>
            <div className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
              {formatINR(results.totalOutlay)}{" "}
              <span className="text-xs font-semibold text-slate-500">
                (+18% GST)
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {formatINR(results.totalAdSpend)} Ads +{" "}
              {formatINR(results.totalTwsFee)} TWS fee
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Projected Client Growth
            </span>
            <div className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
              {formatIndianNumber(results.displayLeads)} Leads →{" "}
              <span className="text-emerald-700">
                {results.displayCustomers} Clients
              </span>
            </div>
            <p className="text-xs text-slate-600">
              At {results.effectiveClosingRate.toFixed(1)}% closing rate
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-4 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
              Expected Gross Return
            </span>
            <div className="font-display text-xl font-extrabold text-emerald-700 tabular-nums">
              {formatINR(results.roundedGrossRevenue)}
            </div>
            <p className="text-xs text-emerald-900 font-semibold">
              {results.adRoas}x Ad ROAS · {results.mer}x True Net Return
            </p>
          </div>
        </div>

        {/* Clean, Breathable Client Narrative */}
        <div className="rounded-2xl bg-slate-50/80 border-l-4 border-emerald-500 px-5 py-4 space-y-2">
          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            For <strong className="text-slate-900">{businessLabel}</strong> over
            a <strong className="text-slate-900">{durationPhrase}</strong>, a
            combined investment of{" "}
            <strong className="text-slate-900">
              {formatINR(results.totalOutlay)} (+18% GST)
            </strong>{" "}
            is projected to deliver{" "}
            <strong className="text-emerald-700">
              ~{formatIndianNumber(results.displayLeads)} qualified leads
            </strong>{" "}
            and{" "}
            <strong className="text-emerald-700">
              {results.displayCustomers} new paying customers
            </strong>
            .
          </p>
          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            That generates an estimated{" "}
            <strong className="text-emerald-700">
              {formatINR(results.roundedGrossRevenue)} in gross revenue
            </strong>{" "}
            — delivering a{" "}
            <strong className="text-slate-900">{results.adRoas}x Ad ROAS</strong>{" "}
            and{" "}
            <strong className="text-slate-900">
              {results.mer}x True Net Return (MER)
            </strong>
            .
          </p>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 no-print">
          <span className="text-xs text-slate-500">
            Copies as a clean bulleted breakdown formatted for WhatsApp &amp; email.
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyPitch}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              {showCopiedToast ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Pitch Summary</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] active:bg-[#1da851] text-slate-950 text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
              title="Send Pitch Summary via WhatsApp"
            >
              <MessageSquare className="w-4 h-4 fill-slate-950" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              type="button"
              disabled={isDownloadingPdf}
              onClick={async () => {
                setIsDownloadingPdf(true);
                try {
                  await downloadSimulationReport(inputs, createdAt);
                } finally {
                  setIsDownloadingPdf(false);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-70 text-slate-900 border border-slate-200 text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              {isDownloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isDownloadingPdf ? "Generating PDF..." : "Download PDF"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-925 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom-Right Copy Toast */}
      {showCopiedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-925 text-white text-xs sm:text-sm font-semibold shadow-xl border border-emerald-500/40 no-print"
        >
          <span className="text-emerald-400 font-bold">✓</span>
          <span>Client ROI pitch summary copied for WhatsApp/Email!</span>
        </div>
      )}
    </>
  );
}
