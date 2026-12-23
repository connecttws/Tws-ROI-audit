import { jsPDF } from "jspdf";
import {
  SimulatorInputs,
  calculateSimulation,
  formatCompactNetBadge,
  formatINR,
  formatINRSigned,
  formatIndianNumber,
  getVerticalPreset,
} from "@/lib/roi-model";

let cachedFonts: { regular: string; bold: string } | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function loadPdfFonts(): Promise<{ regular: string; bold: string } | null> {
  if (cachedFonts) return cachedFonts;
  try {
    const [regRes, boldRes] = await Promise.all([
      fetch("/fonts/NotoSans-Regular.ttf"),
      fetch("/fonts/NotoSans-Bold.ttf"),
    ]);
    if (!regRes.ok || !boldRes.ok) return null;
    const [regBuf, boldBuf] = await Promise.all([
      regRes.arrayBuffer(),
      boldRes.arrayBuffer(),
    ]);
    cachedFonts = {
      regular: arrayBufferToBase64(regBuf),
      bold: arrayBufferToBase64(boldBuf),
    };
    return cachedFonts;
  } catch {
    return null;
  }
}

/**
 * Generates and downloads an executive A4 PDF report directly for any active
 * or saved ROI simulation.
 */
export async function downloadSimulationReport(
  inputs: SimulatorInputs,
  createdAt?: string
): Promise<void> {
  if (typeof window === "undefined") return;

  const results = calculateSimulation(inputs);
  const preset = getVerticalPreset(inputs.verticalId);
  const clientTitle = inputs.clientName.trim() || preset.name;
  const durationLabel =
    results.months === 3 ? "3-Month Growth Sprint" : "1-Month Launch Campaign";
  const dateObj = createdAt ? new Date(createdAt) : new Date();
  const dateText = dateObj.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const slug = clientTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const fileName = `${slug || "tws-client"}-roi-report.pdf`;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const fonts = await loadPdfFonts();
  const fontFamily = fonts ? "NotoSans" : "helvetica";
  const sanitize = (str: string) =>
    fonts ? str : str.replaceAll("₹", "Rs. ").replaceAll("→", "->");

  if (fonts) {
    doc.addFileToVFS("NotoSans-Regular.ttf", fonts.regular);
    doc.addFont("NotoSans-Regular.ttf", "NotoSans", "normal");
    doc.addFileToVFS("NotoSans-Bold.ttf", fonts.bold);
    doc.addFont("NotoSans-Bold.ttf", "NotoSans", "bold");
  }

  const pageW = 210;
  const margin = 14;
  const contentW = pageW - margin * 2; // 182mm

  // Page background subtle tint
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, 210, 297, "F");

  // 1. Dark Executive Header Banner
  const headerY = 12;
  const headerH = 25;
  doc.setFillColor(10, 15, 29);
  doc.roundedRect(margin, headerY, contentW, headerH, 4, 4, "F");

  // TWS badge
  doc.setFillColor(5, 150, 105);
  doc.roundedRect(margin + 5, headerY + 6.5, 12, 12, 2.5, 2.5, "F");
  doc.setFont(fontFamily, "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("TWS", margin + 11, headerY + 13.8, { align: "center" });

  // Title & Subtitle
  doc.setFontSize(13.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitize(`${clientTitle} — Client ROI Report`),
    margin + 21,
    headerY + 11.5
  );
  doc.setFont(fontFamily, "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    sanitize(`TWS — Team With Someone · Generated ${dateText}`),
    margin + 21,
    headerY + 17.5
  );

  // Right Duration & Vertical Pill
  const badgeText = sanitize(`${preset.name} · ${durationLabel}`);
  doc.setFont(fontFamily, "bold");
  doc.setFontSize(7.5);
  const badgeW = Math.min(72, doc.getTextWidth(badgeText) + 8);
  const badgeX = margin + contentW - badgeW - 5;
  doc.setFillColor(21, 30, 50);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(badgeX, headerY + 8, badgeW, 8.5, 4, 4, "FD");
  doc.setTextColor(110, 231, 183);
  doc.text(badgeText, badgeX + badgeW / 2, headerY + 13.5, { align: "center" });

  // 2. Six KPI Cards (3x2 Grid)
  const kpiGap = 4;
  const kpiW = (contentW - kpiGap * 2) / 3; // 58mm
  const kpiH = 24;
  const row1Y = 42;
  const row2Y = row1Y + kpiH + 4;

  const drawKpiCard = (
    x: number,
    y: number,
    label: string,
    value: string,
    sub: string,
    variant: "light" | "emerald" | "dark" = "light",
    extraBadge?: string
  ) => {
    if (variant === "emerald") {
      doc.setFillColor(5, 150, 105);
      doc.setDrawColor(16, 185, 129);
    } else if (variant === "dark") {
      doc.setFillColor(10, 15, 29);
      doc.setDrawColor(30, 41, 59);
    } else {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
    }
    doc.roundedRect(x, y, kpiW, kpiH, 3.5, 3.5, "FD");

    doc.setFont(fontFamily, "bold");
    doc.setFontSize(6.8);
    if (variant === "emerald") doc.setTextColor(209, 250, 229);
    else if (variant === "dark") doc.setTextColor(148, 163, 184);
    else doc.setTextColor(100, 116, 139);
    doc.text(label, x + 4.5, y + 6);

    doc.setFontSize(15);
    if (variant === "emerald") doc.setTextColor(255, 255, 255);
    else if (variant === "dark") doc.setTextColor(52, 211, 153);
    else doc.setTextColor(15, 23, 42);
    const valStr = sanitize(value);
    doc.text(valStr, x + 4.5, y + 14.5);

    if (extraBadge) {
      const valW = doc.getTextWidth(valStr);
      doc.setFontSize(6.8);
      doc.setTextColor(110, 231, 183);
      doc.text(sanitize(extraBadge), x + 6.5 + valW, y + 14.2);
    }

    doc.setFont(fontFamily, "normal");
    doc.setFontSize(7.2);
    if (variant === "emerald") doc.setTextColor(209, 250, 229);
    else if (variant === "dark") doc.setTextColor(148, 163, 184);
    else doc.setTextColor(100, 116, 139);
    doc.text(sanitize(sub), x + 4.5, y + 20.2);
  };

  drawKpiCard(
    margin,
    row1Y,
    "TOTAL LEADS GENERATED",
    formatIndianNumber(results.displayLeads),
    `At ${formatINR(inputs.cpl)} / qualified lead`
  );
  drawKpiCard(
    margin + kpiW + kpiGap,
    row1Y,
    "NEW CUSTOMERS CLOSED",
    results.displayCustomers,
    `At ${results.effectiveClosingRate.toFixed(1)}% conversion rate`
  );
  drawKpiCard(
    margin + (kpiW + kpiGap) * 2,
    row1Y,
    "PROJECTED GROSS REVENUE",
    formatINR(results.roundedGrossRevenue),
    `Avg. ${formatINR(results.monthlyAvgRevenue)} / month`,
    "emerald"
  );

  drawKpiCard(
    margin,
    row2Y,
    "TOTAL CASH OUTLAY",
    formatINR(results.totalOutlay),
    `${formatINR(results.totalAdSpend)} Ads + ${formatINR(results.totalTwsFee)} TWS (+18% GST)`
  );
  drawKpiCard(
    margin + kpiW + kpiGap,
    row2Y,
    "AD PLATFORM ROAS",
    `${results.adRoas}x`,
    `Return on ${formatINR(results.totalAdSpend)} ad spend`
  );
  drawKpiCard(
    margin + (kpiW + kpiGap) * 2,
    row2Y,
    "TRUE NET RETURN (MER)",
    `${results.mer}x`,
    "Revenue ÷ (Ad Spend + TWS Fee)",
    "dark",
    formatCompactNetBadge(results.netSurplus)
  );

  // 3. Investment vs. Projected Return Breakdown
  const bdY = row2Y + kpiH + 5;
  const bdH = 56;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, bdY, contentW, bdH, 3.5, 3.5, "FD");

  doc.setFont(fontFamily, "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Investment vs. Projected Return Breakdown", margin + 5, bdY + 7);

  // Legend right
  doc.setFontSize(7);
  doc.setFillColor(245, 158, 11);
  doc.circle(margin + 123, bdY + 5.8, 1.3, "F");
  doc.setTextColor(100, 116, 139);
  doc.text("Ad Spend", margin + 125.5, bdY + 6.8);

  doc.setFillColor(10, 15, 29);
  doc.circle(margin + 143, bdY + 5.8, 1.3, "F");
  doc.text("TWS Fee", margin + 145.5, bdY + 6.8);

  doc.setFillColor(5, 150, 105);
  doc.circle(margin + 161, bdY + 5.8, 1.3, "F");
  doc.text("Revenue", margin + 163.5, bdY + 6.8);

  const barTrackW = contentW - 10;
  const barX = margin + 5;

  // Bar 1: Outlay
  doc.setFont(fontFamily, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text("Total Cash Outlay (Ad Spend + TWS Retainer)", barX, bdY + 13.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    sanitize(
      `${formatINR(results.totalOutlay)} (${formatINR(results.totalAdSpend)} Ads + ${formatINR(results.totalTwsFee)} TWS)`
    ),
    barX + barTrackW,
    bdY + 13.5,
    { align: "right" }
  );
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(barX, bdY + 15, barTrackW, 5, 1.5, 1.5, "F");
  const outlayW = Math.max(4, (results.outlayBarPercent / 100) * barTrackW);
  const adsW = (results.adSharePercent / 100) * outlayW;
  const twsW = outlayW - adsW;
  if (adsW > 0) {
    doc.setFillColor(245, 158, 11);
    doc.roundedRect(barX, bdY + 15, adsW, 5, 1.2, 1.2, "F");
  }
  if (twsW > 0.5) {
    doc.setFillColor(10, 15, 29);
    doc.rect(barX + adsW, bdY + 15, twsW, 5, "F");
  }

  // Bar 2: Gross Revenue
  doc.setTextColor(4, 120, 87);
  doc.text("Projected Gross Revenue Generated", barX, bdY + 25);
  doc.text(
    sanitize(formatINR(results.roundedGrossRevenue)),
    barX + barTrackW,
    bdY + 25,
    { align: "right" }
  );
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(barX, bdY + 26.5, barTrackW, 5, 1.5, 1.5, "F");
  const revW = Math.max(4, (results.revenueBarPercent / 100) * barTrackW);
  if (results.roundedGrossRevenue > 0) {
    doc.setFillColor(5, 150, 105);
    doc.roundedRect(barX, bdY + 26.5, revW, 5, 1.2, 1.2, "F");
  }

  // Bar 3: Net Surplus
  doc.setTextColor(51, 65, 85);
  doc.text("Net Surplus After Marketing & Agency Cost", barX, bdY + 36.5);
  if (results.netSurplus >= 0) doc.setTextColor(15, 118, 110);
  else doc.setTextColor(225, 29, 72);
  doc.text(
    sanitize(formatINRSigned(results.netSurplus)),
    barX + barTrackW,
    bdY + 36.5,
    { align: "right" }
  );
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(barX, bdY + 38, barTrackW, 5, 1.5, 1.5, "F");
  if (results.netSurplus > 0) {
    const surW = Math.max(4, (results.surplusBarPercent / 100) * barTrackW);
    doc.setFillColor(13, 148, 136);
    doc.roundedRect(barX, bdY + 38, surW, 5, 1.2, 1.2, "F");
  } else {
    doc.setFillColor(244, 63, 94);
    doc.roundedRect(barX, bdY + 38, 4, 5, 1.2, 1.2, "F");
  }

  // 3-Step Funnel Strip
  const funnelY = bdY + 45.5;
  const funnelW = (barTrackW - 6) / 3;
  const funnelItems = [
    {
      label: "1. Targeted Clicks",
      val: `~${formatIndianNumber(results.targetedClicks)}`,
      highlight: false,
    },
    {
      label: "2. Qualified Leads",
      val: formatIndianNumber(results.displayLeads),
      highlight: true,
    },
    {
      label: "3. Closed Clients",
      val: results.displayCustomers,
      highlight: false,
    },
  ];
  funnelItems.forEach((f, idx) => {
    const fx = barX + idx * (funnelW + 3);
    if (f.highlight) {
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(167, 243, 208);
    } else {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
    }
    doc.roundedRect(fx, funnelY, funnelW, 8.5, 2, 2, "FD");
    doc.setFont(fontFamily, "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(f.highlight ? 6 : 100, f.highlight ? 95 : 116, f.highlight ? 70 : 139);
    doc.text(f.label, fx + funnelW / 2, funnelY + 3.3, { align: "center" });
    doc.setFontSize(9);
    doc.setTextColor(f.highlight ? 4 : 15, f.highlight ? 120 : 23, f.highlight ? 87 : 42);
    doc.text(sanitize(f.val), fx + funnelW / 2, funnelY + 7.2, { align: "center" });
  });

  // 4. TWS Marketing Strategy Blueprint (Dark Card)
  const bpY = bdY + bdH + 5;
  const bpH = 62;
  doc.setFillColor(10, 15, 29);
  doc.roundedRect(margin, bpY, contentW, bpH, 4, 4, "F");

  doc.setFont(fontFamily, "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("TWS Marketing Strategy Blueprint", margin + 5.5, bpY + 7.5);
  doc.setFont(fontFamily, "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    sanitize(`2-stage acquisition & closing playbook tailored for ${preset.name}`),
    margin + 5.5,
    bpY + 12.2
  );

  const stageW = (contentW - 15) / 2;
  const stageY = bpY + 15.5;
  const stageH = 42.5;

  const drawStageCard = (
    sx: number,
    badge: string,
    title: string,
    points: string[],
    outcome: string,
    accent: [number, number, number]
  ) => {
    doc.setFillColor(21, 30, 50);
    doc.setDrawColor(30, 41, 59);
    doc.roundedRect(sx, stageY, stageW, stageH, 3, 3, "FD");

    doc.setFont(fontFamily, "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.text(badge, sx + 4.5, stageY + 6);

    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text(title, sx + 4.5, stageY + 11.5);

    doc.setFont(fontFamily, "normal");
    doc.setFontSize(7.4);
    doc.setTextColor(226, 232, 240);
    let curY = stageY + 17;
    points.forEach((pt) => {
      const wrapped = doc.splitTextToSize(sanitize(`• ${pt}`), stageW - 9);
      doc.text(wrapped, sx + 4.5, curY);
      curY += wrapped.length * 3.6 + 1.2;
    });

    doc.setDrawColor(30, 41, 59);
    doc.line(sx + 4.5, stageY + stageH - 7.5, sx + stageW - 4.5, stageY + stageH - 7.5);
    doc.setFont(fontFamily, "bold");
    doc.setFontSize(7);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.text(sanitize(`Outcome: ${outcome}`), sx + 4.5, stageY + stageH - 3);
  };

  drawStageCard(
    margin + 5,
    "01 · TOP OF FUNNEL",
    "Ads, GMB & Hook Videos",
    preset.topFunnelPoints,
    preset.topFunnelOutcome,
    [110, 231, 183]
  );
  drawStageCard(
    margin + 10 + stageW,
    "02 · BOTTOM OF FUNNEL",
    "15-Min Follow-Up & Offer Hooks",
    preset.bottomFunnelPoints,
    preset.bottomFunnelOutcome,
    [252, 211, 77]
  );

  // 5. Executive Client Pitch Summary & Assumptions
  const pitchY = bpY + bpH + 5;
  const pitchH = 44;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, pitchY, contentW, pitchH, 3.5, 3.5, "FD");

  doc.setFont(fontFamily, "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(4, 120, 87);
  doc.text("EXECUTIVE CLIENT PITCH SUMMARY", margin + 5.5, pitchY + 7);

  // Soft quote box with emerald left bar
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin + 5, pitchY + 10, contentW - 10, 22, 2, 2, "F");
  doc.setFillColor(5, 150, 105);
  doc.rect(margin + 5, pitchY + 10, 1.3, 22, "F");

  const businessLabel = inputs.clientName.trim() || "your business";
  const pitchParagraph = sanitize(
    `For ${businessLabel} over a ${durationLabel}, a combined investment of ${formatINR(results.totalOutlay)} (+18% GST) is projected to deliver ~${formatIndianNumber(results.displayLeads)} qualified leads and ${results.displayCustomers} new paying customers. That generates an estimated ${formatINR(results.roundedGrossRevenue)} in gross revenue — delivering a ${results.adRoas}x Ad ROAS and ${results.mer}x True Net Return (MER).`
  );
  doc.setFont(fontFamily, "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);
  const pitchLines = doc.splitTextToSize(pitchParagraph, contentW - 17);
  doc.text(pitchLines, margin + 9, pitchY + 15.5);

  // Assumptions Strip
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  const assumptions = sanitize(
    `Assumptions: LTV ${formatINR(inputs.ltv)} · Ad Budget ${formatINR(inputs.monthlyAdBudget)}/mo · M1 TWS Fee ${formatINR(inputs.month1Fee)} (${inputs.applyRenewal ? "Renewal active" : "Flat"}) · CPL ${formatINR(inputs.cpl)} · Base Closing ${inputs.closingRate}% · Scenario ${inputs.scenarioMultiplier.toFixed(1)}x`
  );
  doc.text(assumptions, margin + 5.5, pitchY + 38.5);

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "Prepared by TWS — Team With Someone · Client ROI Simulator",
    margin,
    289
  );
  doc.text(
    sanitize("All figures in INR (₹) · Agency & ad spend subject to +18% GST"),
    pageW - margin,
    289,
    { align: "right" }
  );

  doc.save(fileName);
}
