"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Building2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  SimulatorInputs,
  formatINR,
  formatIndianNumber,
  getVerticalPreset,
} from "@/lib/roi-model";
import { downloadSimulationReport } from "@/lib/report-download";

export interface SavedSimulationItem {
  id: string;
  clientName: string;
  verticalId: string;
  verticalName: string;
  durationMonths: number;
  totalAdSpend: number;
  totalTwsFee: number;
  totalOutlay: number;
  displayLeads: number;
  displayCustomers: string;
  grossRevenue: number;
  netSurplus: number;
  adRoas: string;
  mer: string;
  scenarioMultiplier: number;
  inputs: SimulatorInputs;
  createdAt: string;
  updatedAt: string;
}

interface AdminRecordsModalProps {
  onClose: () => void;
  onSelectSimulation: (record: SavedSimulationItem) => void;
}

export function AdminRecordsModal({
  onClose,
  onSelectSimulation,
}: AdminRecordsModalProps) {
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [verifiedPassword, setVerifiedPassword] = useState<string | null>(null);
  const [authError, setAuthError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [records, setRecords] = useState<SavedSimulationItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const passwordFieldRef = useRef<HTMLInputElement | null>(null);

  const fetchRecords = useCallback(async (adminPass: string) => {
    setIsLoading(true);
    setFetchError("");
    try {
      const res = await fetch("/api/simulations?limit=100", {
        headers: {
          "x-admin-password": adminPass,
        },
      });
      const data = (await res.json()) as {
        success?: boolean;
        simulations?: SavedSimulationItem[];
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load saved ROI fill-ups.");
      }
      setRecords(data.simulations || []);
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Failed to load saved records."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-focus password input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      passwordFieldRef.current?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setAuthError("Please enter the administrator password.");
      return;
    }

    setIsVerifying(true);
    setAuthError("");
    try {
      const res = await fetch("/api/simulations/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setAuthError(data.error || "Incorrect password.");
        return;
      }
      setVerifiedPassword(passwordInput);
      await fetchRecords(passwordInput);
    } catch {
      setAuthError("Unable to verify password right now.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!verifiedPassword) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/simulations/${id}`, {
        method: "DELETE",
        headers: { "x-admin-password": verifiedPassword },
      });
      if (res.ok) {
        setRecords((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRecords = records.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (item.clientName || "").toLowerCase().includes(q) ||
      item.verticalName.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        verifiedPassword ? "Saved ROI Simulations" : "Admin Password Verification"
      }
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn no-print"
    >
      {!verifiedPassword ? (
        /* Step A: Password Prompt Modal */
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-cardReveal">
          <div className="bg-slate-925 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold text-white">
                  Admin Records Access
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Enter password to view saved ROI fill-ups
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close password prompt"
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-700"
              >
                Password
              </label>
              <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-xl px-3.5 py-3 transition-all">
                <input
                  ref={passwordFieldRef}
                  id="admin-password-input"
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError("");
                  }}
                  placeholder="Enter password..."
                  className="w-full bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none pr-2"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {authError && (
                <p className="text-xs font-semibold text-rose-600">
                  {authError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isVerifying}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                {isVerifying && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Unlock Records</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Step B: Saved Fill-Ups List Modal */
        <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh] animate-cardReveal">
          {/* Header */}
          <div className="bg-slate-925 text-white px-6 py-4.5 border-b border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                Saved Client ROI Fill-Ups
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any submission to view its complete report or download directly
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fetchRecords(verifiedPassword)}
                title="Refresh saved list"
                className="p-2 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close records list"
                className="p-2 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="px-6 py-3.5 border-b border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by client name, vertical, or ID..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <span className="text-xs font-bold text-slate-500 shrink-0">
              {filteredRecords.length}{" "}
              {filteredRecords.length === 1 ? "record" : "records"}
            </span>
          </div>

          {/* List Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-3 flex-1">
            {isLoading ? (
              <div className="py-14 flex flex-col items-center justify-center gap-2.5 text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                <span className="text-xs font-semibold">
                  Loading saved ROI fill-ups...
                </span>
              </div>
            ) : fetchError ? (
              <div className="py-12 text-center space-y-2">
                <p className="text-sm font-bold text-rose-600">{fetchError}</p>
                <button
                  type="button"
                  onClick={() => fetchRecords(verifiedPassword)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-800">
                  {search
                    ? "No matching ROI fill-ups found"
                    : "No saved ROI fill-ups yet"}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {search
                    ? "Try a different client name or industry vertical."
                    : "Completed ROI simulations will automatically be saved to the database here."}
                </p>
              </div>
            ) : (
              filteredRecords.map((item) => {
                const preset = getVerticalPreset(item.inputs.verticalId);
                const displayName = item.clientName?.trim() || "Unnamed Client";
                const createdLabel = new Date(item.createdAt).toLocaleString(
                  "en-IN",
                  {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                );

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectSimulation(item)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectSimulation(item);
                      }
                    }}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-extrabold text-slate-900 truncate">
                          {displayName}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                          <span>{preset.emoji}</span>
                          <span>{item.verticalName}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          {item.durationMonths === 3
                            ? "3-Month Sprint"
                            : "1-Month Launch"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span>
                          Outlay:{" "}
                          <strong className="text-slate-900">
                            {formatINR(item.totalOutlay)}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Leads:{" "}
                          <strong className="text-slate-900">
                            {formatIndianNumber(item.displayLeads)}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Revenue:{" "}
                          <strong className="text-emerald-700">
                            {formatINR(item.grossRevenue)}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          MER:{" "}
                          <strong className="text-slate-900">{item.mer}x</strong>
                        </span>
                        <span>•</span>
                        <span className="text-slate-400">{createdLabel}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSimulation(item);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                        title="Open Full ROI Report"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Report</span>
                      </button>

                      <button
                        type="button"
                        disabled={downloadingId === item.id}
                        onClick={async (e) => {
                          e.stopPropagation();
                          setDownloadingId(item.id);
                          try {
                            await downloadSimulationReport(
                              item.inputs,
                              item.createdAt
                            );
                          } finally {
                            setDownloadingId(null);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-70 text-slate-800 border border-slate-200 text-xs font-bold transition-colors cursor-pointer"
                        title="Download ROI Report PDF"
                      >
                        {downloadingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {downloadingId === item.id ? "PDF..." : "Download PDF"}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={(e) => handleDelete(e, item.id)}
                        className="p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
                        title="Delete Record"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Stored in PostgreSQL schema{" "}
              <code className="px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-800 font-mono text-[11px]">
                tws_roi_calculator
              </code>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-925 hover:bg-slate-800 font-bold text-white transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
