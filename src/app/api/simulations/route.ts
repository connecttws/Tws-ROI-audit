import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  SimulatorInputs,
  calculateSimulation,
  getVerticalPreset,
} from "@/lib/roi-model";

function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.ROI_ADMIN_PASSWORD || "Welcome@123";
  const provided = req.headers.get("x-admin-password") || "";
  return provided === expected;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { inputs?: SimulatorInputs };
    const rawInputs = body?.inputs;

    if (!rawInputs) {
      return NextResponse.json(
        { success: false, error: "Simulation inputs are required." },
        { status: 400 }
      );
    }

    const preset = getVerticalPreset(rawInputs.verticalId);
    const normalizedInputs: SimulatorInputs = {
      clientName: String(rawInputs.clientName || "").trim().slice(0, 255),
      duration: rawInputs.duration === 1 ? 1 : 3,
      verticalId: preset.id,
      ltv: Math.max(0, Math.round(Number(rawInputs.ltv) || 0)),
      monthlyAdBudget: Math.max(
        0,
        Math.round(Number(rawInputs.monthlyAdBudget) || 0)
      ),
      month1Fee: Math.max(0, Math.round(Number(rawInputs.month1Fee) || 0)),
      applyRenewal: Boolean(rawInputs.applyRenewal),
      cpl: Math.max(1, Math.round(Number(rawInputs.cpl) || 1)),
      closingRate: Math.max(0, Number(rawInputs.closingRate) || 0),
      scenarioMultiplier:
        rawInputs.scenarioMultiplier === 0.7 ||
        rawInputs.scenarioMultiplier === 1.3
          ? rawInputs.scenarioMultiplier
          : 1.0,
    };

    const computed = calculateSimulation(normalizedInputs);

    const saved = await prisma.roiSimulation.create({
      data: {
        clientName: normalizedInputs.clientName,
        verticalId: preset.id,
        verticalName: preset.name,
        durationMonths: computed.months,

        ltv: normalizedInputs.ltv,
        monthlyAdBudget: normalizedInputs.monthlyAdBudget,
        month1Fee: normalizedInputs.month1Fee,
        applyRenewal: normalizedInputs.applyRenewal,
        cpl: normalizedInputs.cpl,
        closingRate: normalizedInputs.closingRate,
        scenarioMultiplier: normalizedInputs.scenarioMultiplier,

        totalAdSpend: computed.totalAdSpend,
        totalTwsFee: computed.totalTwsFee,
        totalOutlay: computed.totalOutlay,
        displayLeads: computed.displayLeads,
        displayCustomers: computed.displayCustomers,
        grossRevenue: computed.roundedGrossRevenue,
        netSurplus: computed.netSurplus,
        adRoas: computed.adRoas,
        mer: computed.mer,

        inputsJson: normalizedInputs as unknown as Prisma.InputJsonValue,
        resultsJson: computed as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({
      success: true,
      id: saved.id,
      simulation: {
        id: saved.id,
        createdAt: saved.createdAt.toISOString(),
        inputs: normalizedInputs,
        results: computed,
      },
    });
  } catch (error) {
    console.error("Error saving ROI simulation:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to save ROI simulation.",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const vertical = searchParams.get("vertical")?.trim() || "";
    const limit = Math.min(
      Math.max(parseInt(searchParams.get("limit") || "100", 10) || 100, 1),
      200
    );

    const where: Prisma.RoiSimulationWhereInput = {};
    if (search) {
      where.OR = [
        { clientName: { contains: search, mode: "insensitive" } },
        { verticalName: { contains: search, mode: "insensitive" } },
        { id: { contains: search, mode: "insensitive" } },
      ];
    }
    if (vertical) {
      where.verticalId = vertical;
    }

    const records = await prisma.roiSimulation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json({
      success: true,
      simulations: records.map((r) => ({
        id: r.id,
        clientName: r.clientName,
        verticalId: r.verticalId,
        verticalName: r.verticalName,
        durationMonths: r.durationMonths,
        totalAdSpend: r.totalAdSpend,
        totalTwsFee: r.totalTwsFee,
        totalOutlay: r.totalOutlay,
        displayLeads: r.displayLeads,
        displayCustomers: r.displayCustomers,
        grossRevenue: r.grossRevenue,
        netSurplus: r.netSurplus,
        adRoas: r.adRoas,
        mer: r.mer,
        scenarioMultiplier: r.scenarioMultiplier,
        inputs: r.inputsJson as unknown as SimulatorInputs,
        results: r.resultsJson,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Error listing ROI simulations:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch saved ROI simulations.",
      },
      { status: 500 }
    );
  }
}
