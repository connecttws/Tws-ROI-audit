"use client";

import React, { useMemo, useRef, useState } from "react";
import { SimulatorHeader, SimulatorStep } from "@/components/SimulatorHeader";
import { Step1BusinessProfile } from "@/components/Step1BusinessProfile";
import { Step2InputsBuilder } from "@/components/Step2InputsBuilder";
import { Step3ResultsReport } from "@/components/Step3ResultsReport";
import {
  AdminRecordsModal,
  SavedSimulationItem,
} from "@/components/AdminRecordsModal";
import {
  SimulatorInputs,
  VerticalId,
  calculateSimulation,
  getInitialInputs,
  getVerticalPreset,
} from "@/lib/roi-model";

export default function ClientRoiSimulatorPage() {
  const [inputs, setInputs] = useState<SimulatorInputs>(() =>
    getInitialInputs("gym")
  );
  const [currentStep, setCurrentStep] = useState<SimulatorStep>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<SimulatorStep>(1);
  const [step1UnlockedCard, setStep1UnlockedCard] = useState<1 | 2>(1);
  const [step2UnlockedCard, setStep2UnlockedCard] = useState<1 | 2 | 3>(1);

  const [savedId, setSavedId] = useState<string | null>(null);
  const [savedCreatedAt, setSavedCreatedAt] = useState<string | undefined>(
    undefined
  );
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const saveRequestRef = useRef(0);

  const results = useMemo(() => calculateSimulation(inputs), [inputs]);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToStep = (step: SimulatorStep) => {
    setCurrentStep(step);
    setMaxVisitedStep((prev) => (step > prev ? step : prev));
    scrollToTop();
  };

  const persistSimulation = async (
    nextInputs: SimulatorInputs,
    existingId: string | null
  ) => {
    const reqId = ++saveRequestRef.current;
    setSaveStatus("saving");
    try {
      const endpoint = existingId
        ? `/api/simulations/${existingId}`
        : "/api/simulations";
      const method = existingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: nextInputs }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        id?: string;
        simulation?: { createdAt?: string };
      };

      if (reqId !== saveRequestRef.current) return;

      if (!res.ok || !data.success) {
        setSaveStatus("error");
        return;
      }

      if (data.id) {
        setSavedId(data.id);
      }
      if (data.simulation?.createdAt) {
        setSavedCreatedAt(data.simulation.createdAt);
      }
      setSaveStatus("saved");
    } catch {
      if (reqId === saveRequestRef.current) {
        setSaveStatus("error");
      }
    }
  };

  const handleSelectVertical = (verticalId: VerticalId) => {
    const preset = getVerticalPreset(verticalId);
    setInputs((prev) => ({
      ...prev,
      verticalId: preset.id,
      ltv: preset.ltv,
      monthlyAdBudget: preset.monthlyAdBudget,
      month1Fee: preset.month1Fee,
      cpl: preset.cpl,
      closingRate: preset.closingRate,
    }));
  };

  const handleResetToPreset = () => {
    const preset = getVerticalPreset(inputs.verticalId);
    setInputs((prev) => ({
      ...prev,
      ltv: preset.ltv,
      monthlyAdBudget: preset.monthlyAdBudget,
      month1Fee: preset.month1Fee,
      applyRenewal: true,
      cpl: preset.cpl,
      closingRate: preset.closingRate,
    }));
  };

  const handleStartOver = () => {
    setInputs(getInitialInputs("gym"));
    setCurrentStep(1);
    setMaxVisitedStep(1);
    setStep1UnlockedCard(1);
    setStep2UnlockedCard(1);
    setSavedId(null);
    setSavedCreatedAt(undefined);
    setSaveStatus("idle");
    scrollToTop();
  };

  const handleUpdateInputs = (patch: Partial<SimulatorInputs>) => {
    const nextInputs = { ...inputs, ...patch };
    setInputs(nextInputs);

    if (currentStep === 3 && savedId) {
      void persistSimulation(nextInputs, savedId);
    }
  };

  const handleGenerateReport = () => {
    goToStep(3);
    void persistSimulation(inputs, savedId);
  };

  const handleLoadSavedSimulation = (record: SavedSimulationItem) => {
    setInputs(record.inputs);
    setSavedId(record.id);
    setSavedCreatedAt(record.createdAt);
    setSaveStatus("saved");
    setStep1UnlockedCard(2);
    setStep2UnlockedCard(3);
    setMaxVisitedStep(3);
    setCurrentStep(3);
    setIsAdminModalOpen(false);
    scrollToTop();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SimulatorHeader
        currentStep={currentStep}
        maxVisitedStep={maxVisitedStep}
        onSelectStep={goToStep}
        onStartOver={handleStartOver}
        onLogoDoubleClick={() => setIsAdminModalOpen(true)}
        clientName={inputs.clientName}
      />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {currentStep === 1 && (
          <Step1BusinessProfile
            clientName={inputs.clientName}
            duration={inputs.duration}
            verticalId={inputs.verticalId}
            unlockedCard={step1UnlockedCard}
            onUnlockCard2={() => setStep1UnlockedCard(2)}
            onClientNameChange={(clientName) =>
              handleUpdateInputs({ clientName })
            }
            onDurationChange={(duration) => handleUpdateInputs({ duration })}
            onSelectVertical={handleSelectVertical}
            onContinue={() => goToStep(2)}
          />
        )}

        {currentStep === 2 && (
          <Step2InputsBuilder
            inputs={inputs}
            results={results}
            unlockedCard={step2UnlockedCard}
            onUnlockCard={(card) => setStep2UnlockedCard(card)}
            onUpdateInputs={handleUpdateInputs}
            onResetToPreset={handleResetToPreset}
            onBack={() => goToStep(1)}
            onContinue={handleGenerateReport}
          />
        )}

        {currentStep === 3 && (
          <Step3ResultsReport
            inputs={inputs}
            results={results}
            saveStatus={saveStatus}
            savedCreatedAt={savedCreatedAt}
            onUpdateInputs={handleUpdateInputs}
            onBackToInputs={() => goToStep(2)}
            onStartOver={handleStartOver}
          />
        )}
      </main>

      {isAdminModalOpen && (
        <AdminRecordsModal
          onClose={() => setIsAdminModalOpen(false)}
          onSelectSimulation={handleLoadSavedSimulation}
        />
      )}
    </div>
  );
}
