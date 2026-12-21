"use client";

import React, { useMemo, useState } from "react";
import { SimulatorHeader, SimulatorStep } from "@/components/SimulatorHeader";
import { Step1BusinessProfile } from "@/components/Step1BusinessProfile";
import { Step2InputsBuilder } from "@/components/Step2InputsBuilder";
import { Step3ResultsReport } from "@/components/Step3ResultsReport";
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
    scrollToTop();
  };

  const handleUpdateInputs = (patch: Partial<SimulatorInputs>) => {
    setInputs((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SimulatorHeader
        currentStep={currentStep}
        maxVisitedStep={maxVisitedStep}
        onSelectStep={goToStep}
        onStartOver={handleStartOver}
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
            onContinue={() => goToStep(3)}
          />
        )}

        {currentStep === 3 && (
          <Step3ResultsReport
            inputs={inputs}
            results={results}
            onUpdateInputs={handleUpdateInputs}
            onBackToInputs={() => goToStep(2)}
            onStartOver={handleStartOver}
          />
        )}
      </main>
    </div>
  );
}
