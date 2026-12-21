export type VerticalId = "gym" | "retail" | "coaching" | "clinic" | "custom";

export type CampaignDuration = 1 | 3;

export type ScenarioMultiplier = 0.7 | 1.0 | 1.3;

export interface VerticalPreset {
  id: VerticalId;
  name: string;
  emoji: string;
  ltv: number;
  monthlyAdBudget: number;
  month1Fee: number;
  cpl: number;
  closingRate: number;
  topFunnelPoints: string[];
  topFunnelOutcome: string;
  bottomFunnelPoints: string[];
  bottomFunnelOutcome: string;
}

export interface TwsTier {
  id: string;
  name: string;
  month1Fee: number;
  renewalFee: number;
  priceLabel: string;
}

export interface ScenarioOption {
  multiplier: ScenarioMultiplier;
  label: string;
  sublabel: string;
  badgeText: string;
}

export interface SimulatorInputs {
  clientName: string;
  duration: CampaignDuration;
  verticalId: VerticalId;
  ltv: number;
  monthlyAdBudget: number;
  month1Fee: number;
  applyRenewal: boolean;
  cpl: number;
  closingRate: number;
  scenarioMultiplier: ScenarioMultiplier;
}

export interface SimulatorResults {
  months: CampaignDuration;
  totalAdSpend: number;
  renewalMonthlyFee: number;
  totalTwsFee: number;
  totalOutlay: number;
  rawLeads: number;
  displayLeads: number;
  targetedClicks: number;
  effectiveClosingRate: number;
  rawCustomers: number;
  displayCustomers: string;
  grossRevenue: number;
  roundedGrossRevenue: number;
  monthlyAvgRevenue: number;
  netSurplus: number;
  adRoas: string;
  mer: string;
  adSharePercent: number;
  twsSharePercent: number;
  outlayBarPercent: number;
  revenueBarPercent: number;
  surplusBarPercent: number;
}

export const VERTICAL_PRESETS: VerticalPreset[] = [
  {
    id: "gym",
    name: "Gym & Fitness",
    emoji: "🏋️",
    ltv: 10000,
    monthlyAdBudget: 30000,
    month1Fee: 22000,
    cpl: 150,
    closingRate: 15,
    topFunnelPoints: [
      "Hyperlocal Meta & Google Ads within a 5 km radius",
      "Google My Business (GMB) local map-pack rank boosting",
      "Transformation & tour hook videos targeting nearby seekers",
    ],
    topFunnelOutcome: "Consistent local inquiries at ~₹150 CPL",
    bottomFunnelPoints: [
      "Instant lead alerts to your front desk & sales team",
      "15-minute human qualification calls (BooClients workflow)",
      "Irresistible 3-day VIP trial pass offer hooks",
    ],
    bottomFunnelOutcome: "15%+ inquiry-to-member closing rate",
  },
  {
    id: "retail",
    name: "Retail Showroom",
    emoji: "🏪",
    ltv: 35000,
    monthlyAdBudget: 50000,
    month1Fee: 22000,
    cpl: 250,
    closingRate: 10,
    topFunnelPoints: [
      "Catalog showcase hook reels featuring hero collections",
      "Seasonal & festive Meta campaigns for nearby shoppers",
      "Hyperlocal GMB + Search ads driving store-visit intent",
    ],
    topFunnelOutcome: "High-intent local buyers ready to visit",
    bottomFunnelPoints: [
      "Instant WhatsApp catalog & showroom location pin delivery",
      "15-minute human qualification calls to confirm store visits",
      "Exclusive in-store privilege vouchers to lock walk-ins",
    ],
    bottomFunnelOutcome: "Digital inquiries → high-ticket walk-ins",
  },
  {
    id: "coaching",
    name: "Coaching / Classes",
    emoji: "🎓",
    ltv: 18000,
    monthlyAdBudget: 25000,
    month1Fee: 22000,
    cpl: 140,
    closingRate: 12,
    topFunnelPoints: [
      'High-intent Google Search ads ("best classes near me")',
      "GMB rating & review velocity optimization for parent trust",
      "Student & parent Meta hooks offering free demo classes",
    ],
    topFunnelOutcome: "Predictable demo & scholarship counseling leads",
    bottomFunnelPoints: [
      "Instant lead alerts routed directly to admissions counselors",
      "15-minute counselor qualification calls (BooClients)",
      "Automated demo-class & counseling reminders",
    ],
    bottomFunnelOutcome: "Higher batch occupancy & predictable enrollments",
  },
  {
    id: "clinic",
    name: "Clinic / Healthcare",
    emoji: "🏥",
    ltv: 6000,
    monthlyAdBudget: 30000,
    month1Fee: 22000,
    cpl: 180,
    closingRate: 20,
    topFunnelPoints: [
      "Treatment-specific Google Search ads for urgent care intent",
      "Hyperlocal GMB visibility across nearby neighborhoods",
      "Doctor-led educational hook reels building instant authority",
    ],
    topFunnelOutcome: "High-trust patient inquiries nearby",
    bottomFunnelPoints: [
      "Instant lead routing to clinic reception & coordinators",
      "15-minute human patient-coordinator follow-up calls",
      "Clear consultation offer hooks reducing no-shows",
    ],
    bottomFunnelOutcome: "Higher appointment show-ups & repeat care",
  },
  {
    id: "custom",
    name: "Custom Business",
    emoji: "⚙️",
    ltv: 15000,
    monthlyAdBudget: 35000,
    month1Fee: 22000,
    cpl: 180,
    closingRate: 15,
    topFunnelPoints: [
      "Full-funnel Meta & Google performance campaigns",
      "Hyperlocal Google My Business (GMB) local dominance",
      "Scroll-stopping hook videos around your core high-margin offer",
    ],
    topFunnelOutcome: "Steady pipeline of qualified local buyers",
    bottomFunnelPoints: [
      "Instant lead notifications with zero response delay",
      "15-minute human follow-up qualification (BooClients)",
      "High-converting entry offer hooks for faster closing",
    ],
    bottomFunnelOutcome: "Raw inquiries → predictable closed revenue",
  },
];

export const TWS_TIERS: TwsTier[] = [
  {
    id: "starter",
    name: "Starter",
    month1Fee: 15000,
    renewalFee: 8000,
    priceLabel: "₹15,000/mo",
  },
  {
    id: "growth",
    name: "Growth + GMB",
    month1Fee: 22000,
    renewalFee: 15000,
    priceLabel: "₹22,000/mo",
  },
  {
    id: "fullstack",
    name: "Full-Stack",
    month1Fee: 40000,
    renewalFee: 30000,
    priceLabel: "₹40,000/mo",
  },
];

export const SCENARIO_OPTIONS: ScenarioOption[] = [
  {
    multiplier: 0.7,
    label: "Conservative",
    sublabel: "0.7x Closing",
    badgeText: "0.7x Conservative",
  },
  {
    multiplier: 1.0,
    label: "Realistic",
    sublabel: "1.0x Benchmark",
    badgeText: "1.0x Realistic Benchmark",
  },
  {
    multiplier: 1.3,
    label: "TWS + Follow-Up",
    sublabel: "1.3x Optimized",
    badgeText: "1.3x TWS + Follow-Up",
  },
];

export function getVerticalPreset(id: VerticalId): VerticalPreset {
  return VERTICAL_PRESETS.find((v) => v.id === id) ?? VERTICAL_PRESETS[0];
}

export function getInitialInputs(verticalId: VerticalId = "gym"): SimulatorInputs {
  const preset = getVerticalPreset(verticalId);
  return {
    clientName: "",
    duration: 3,
    verticalId: preset.id,
    ltv: preset.ltv,
    monthlyAdBudget: preset.monthlyAdBudget,
    month1Fee: preset.month1Fee,
    applyRenewal: true,
    cpl: preset.cpl,
    closingRate: preset.closingRate,
    scenarioMultiplier: 1.0,
  };
}

export function getRenewalFee(month1Fee: number): number {
  const safeFee = Math.max(0, Number.isFinite(month1Fee) ? month1Fee : 0);
  const matchingTier = TWS_TIERS.find((t) => t.month1Fee === safeFee);
  if (matchingTier) {
    return matchingTier.renewalFee;
  }
  return Math.round((safeFee * 0.68) / 500) * 500;
}

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const absFormatted = Math.abs(safe).toLocaleString("en-IN");
  return safe < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

export function formatINRSigned(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const absFormatted = Math.abs(safe).toLocaleString("en-IN");
  if (safe > 0) return `+₹${absFormatted}`;
  if (safe < 0) return `-₹${absFormatted}`;
  return "₹0";
}

export function formatIndianNumber(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return safe.toLocaleString("en-IN");
}

export function formatCompactNetBadge(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe < 0 ? "-" : "+";
  const abs = Math.abs(safe);

  if (abs >= 10_000_000) {
    return `${sign}₹${(abs / 10_000_000).toFixed(2)}Cr Net`;
  }
  if (abs >= 100_000) {
    return `${sign}₹${(abs / 100_000).toFixed(2)}L Net`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${(abs / 1_000).toFixed(1)}K Net`;
  }
  return `${sign}₹${Math.round(abs).toLocaleString("en-IN")} Net`;
}

export function calculateSimulation(inputs: SimulatorInputs): SimulatorResults {
  const months = inputs.duration;
  const safeLtv = Math.max(0, Number.isFinite(inputs.ltv) ? inputs.ltv : 0);
  const safeAdBudget = Math.max(
    0,
    Number.isFinite(inputs.monthlyAdBudget) ? inputs.monthlyAdBudget : 0
  );
  const safeMonth1Fee = Math.max(
    0,
    Number.isFinite(inputs.month1Fee) ? inputs.month1Fee : 0
  );
  const safeCpl = Math.max(1, Number.isFinite(inputs.cpl) ? inputs.cpl : 1);
  const safeClosingRate = Math.max(
    0,
    Number.isFinite(inputs.closingRate) ? inputs.closingRate : 0
  );

  const totalAdSpend = safeAdBudget * months;
  const renewalMonthlyFee = getRenewalFee(safeMonth1Fee);
  const totalTwsFee =
    months === 1
      ? safeMonth1Fee
      : inputs.applyRenewal
        ? safeMonth1Fee + 2 * renewalMonthlyFee
        : 3 * safeMonth1Fee;

  const totalOutlay = totalAdSpend + totalTwsFee;

  const rawLeads = totalAdSpend / safeCpl;
  const displayLeads = Math.round(rawLeads);
  const targetedClicks = Math.round(rawLeads * 10);

  const effectiveClosingRate = safeClosingRate * inputs.scenarioMultiplier;
  const rawCustomers = rawLeads * (effectiveClosingRate / 100);
  const displayCustomers =
    rawCustomers < 10
      ? rawCustomers.toFixed(1)
      : Math.round(rawCustomers).toLocaleString("en-IN");

  const grossRevenue = rawCustomers * safeLtv;
  const roundedGrossRevenue = Math.round(grossRevenue);
  const monthlyAvgRevenue = Math.round(grossRevenue / months);
  const netSurplus = roundedGrossRevenue - totalOutlay;

  const adRoas = totalAdSpend > 0 ? (grossRevenue / totalAdSpend).toFixed(1) : "0.0";
  const mer = totalOutlay > 0 ? (grossRevenue / totalOutlay).toFixed(1) : "0.0";

  const scaleMax = Math.max(totalOutlay, roundedGrossRevenue, 1);
  const adSharePercent = totalOutlay > 0 ? (totalAdSpend / totalOutlay) * 100 : 0;
  const twsSharePercent = totalOutlay > 0 ? (totalTwsFee / totalOutlay) * 100 : 0;

  const outlayBarPercent =
    totalOutlay > 0 ? Math.max(4, (totalOutlay / scaleMax) * 100) : 0;
  const revenueBarPercent =
    roundedGrossRevenue > 0
      ? Math.max(4, (roundedGrossRevenue / scaleMax) * 100)
      : 0;
  const surplusBarPercent =
    netSurplus > 0 ? Math.max(4, (netSurplus / scaleMax) * 100) : 0;

  return {
    months,
    totalAdSpend,
    renewalMonthlyFee,
    totalTwsFee,
    totalOutlay,
    rawLeads,
    displayLeads,
    targetedClicks,
    effectiveClosingRate,
    rawCustomers,
    displayCustomers,
    grossRevenue,
    roundedGrossRevenue,
    monthlyAvgRevenue,
    netSurplus,
    adRoas,
    mer,
    adSharePercent,
    twsSharePercent,
    outlayBarPercent,
    revenueBarPercent,
    surplusBarPercent,
  };
}

export function buildPitchSummaryText(
  inputs: SimulatorInputs,
  results: SimulatorResults
): string {
  const preset = getVerticalPreset(inputs.verticalId);
  const durationPhrase =
    results.months === 3 ? "3-Month Sprint" : "1-Month Launch Campaign";
  const businessLabel = inputs.clientName.trim() || "Your Business";

  return (
    `*TWS - Team With Someone | Growth & ROI Projection*\n` +
    `*Client:* ${businessLabel}\n` +
    `*Vertical:* ${preset.name} · ${durationPhrase}\n\n` +
    `*Investment Breakdown:*\n` +
    `• Ad Spend: ${formatINR(results.totalAdSpend)}\n` +
    `• TWS Management: ${formatINR(results.totalTwsFee)}\n` +
    `• Total Cash Outlay: ${formatINR(results.totalOutlay)} (+18% GST)\n\n` +
    `*Projected Growth Outcomes:*\n` +
    `• Qualified Leads: ~${formatIndianNumber(results.displayLeads)}\n` +
    `• New Customers Closed: ${results.displayCustomers} (at ${results.effectiveClosingRate.toFixed(1)}% closing rate)\n` +
    `• Projected Gross Revenue: ${formatINR(results.roundedGrossRevenue)}\n` +
    `• Ad Platform ROAS: ${results.adRoas}x\n` +
    `• True Net Return (MER): ${results.mer}x`
  );
}
