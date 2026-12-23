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

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const record = await prisma.roiSimulation.findUnique({ where: { id } });

    if (!record) {
      return NextResponse.json(
        { success: false, error: "Simulation record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      simulation: {
        id: record.id,
        clientName: record.clientName,
        verticalId: record.verticalId,
        verticalName: record.verticalName,
        durationMonths: record.durationMonths,
        inputs: record.inputsJson,
        results: record.resultsJson,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error fetching simulation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch simulation record." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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

    const updated = await prisma.roiSimulation.update({
      where: { id },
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
      id: updated.id,
      simulation: {
        id: updated.id,
        createdAt: updated.createdAt.toISOString(),
        inputs: normalizedInputs,
        results: computed,
      },
    });
  } catch (error) {
    console.error("Error updating ROI simulation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update ROI simulation." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    await prisma.roiSimulation.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting simulation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete simulation record." },
      { status: 500 }
    );
  }
}
