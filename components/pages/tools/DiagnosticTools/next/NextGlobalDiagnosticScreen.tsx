import { VStack } from "@/components/ui/vstack";
import { Wizard, WizardRef, WizardStepProps } from "@/components/custom/Wizard";
import React, { Suspense, lazy, useRef } from "react";
import { Loading } from "@/components/custom/Loading";

// Lazy loading des steps pour améliorer les performances
const NextGlobalAnthropometricStep = lazy(() => import("./NextGlobalAnthropometricStep").then(module => ({ default: module.NextGlobalAnthropometricStep })));
const NextGlobalClinicalStep = lazy(() => import("./NextGlobalClinicalStep").then(module => ({ default: module.NextGlobalClinicalStep })));
const NextGlobalBiologicalStep = lazy(() => import("./NextGlobalBiologicalStep").then(module => ({ default: module.NextGlobalBiologicalStep })));
const NextGlobalResult = lazy(() => import("./NextGlobalResult").then(module => ({ default: module.NextGlobalResult })));

export const NEXT_GLOBAL_DIAGNOSTIC_WORKFLOW: Record<string, WizardStepProps> = {
  step1: {
    label: "Calcule Anthropométrique",
    stepNumber: 1,
    children: (
      <Suspense fallback={<Loading />}>
        <NextGlobalAnthropometricStep />
      </Suspense>
    ),
    nextBtnLabel: "Suivante",
  },
  step2: {
    label: "Données cliniques",
    stepNumber: 2,
    children: (
      <Suspense fallback={<Loading />}>
        <NextGlobalClinicalStep />
      </Suspense>
    ),
    nextBtnLabel: "Suivante",
    prevBtnLabel: "Précedente",
  },
  step3: {
    label: "Données biologiques",
    stepNumber: 3,
    children: (
      <Suspense fallback={<Loading />}>
        <NextGlobalBiologicalStep />
      </Suspense>
    ),
    nextBtnLabel: "Analyser",
    prevBtnLabel: "Précedente",
  },
  step4: {
    label: "Diagnostic",
    stepNumber: 4,
    children: (
      <Suspense fallback={<Loading />}>
        <NextGlobalResult />
      </Suspense>
    ),
    hideNextBtn: true,
    nextBtnLabel: "Analyser",
    prevBtnLabel: "Précedente",
  },
};

export function NextGlobalDiagnosticScreen() {
  const wizardRef = useRef<WizardRef>(null);
  return (
    <VStack className="flex-1 bg-background-primary">
      <Wizard startStep={1} ref={wizardRef}>
        {Object.values(NEXT_GLOBAL_DIAGNOSTIC_WORKFLOW).map(step => (
          <Wizard.Step key={step.stepNumber} {...step} />
        ))}
      </Wizard>
    </VStack>
  );
}
