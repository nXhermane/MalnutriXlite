import { VStack } from "@/components/ui/vstack";
import { NextGlobalAnthropometricStep } from "./NextGlobalAnthropometricStep";
import { NextGlobalClinicalStep } from "./NextGlobalClinicalStep";
import { NextGlobalBiologicalStep } from "./NextGlobalBiologicalStep";
import { NextGlobalResult } from "./NextGlobalResult";
import { Wizard, WizardStepProps } from "@/components/custom/Wizard";

export const NEXT_GLOBAL_DIAGNOSTIC_WORKFLOW: Record<string, WizardStepProps> = {
  step1: {
    label: "Calcule Anthropométrique",
    stepNumber: 1,
    children: <NextGlobalAnthropometricStep />,
    nextBtnLabel: "Suivante",
  },
  step2: {
    label: "Données cliniques",
    stepNumber: 2,
    children: <NextGlobalClinicalStep />,
    nextBtnLabel: "Suivante",
    prevBtnLabel: "Précedente",
  },
  step3: {
    label: "Données biologiques",
    stepNumber: 3,
    children: <NextGlobalBiologicalStep />,
    nextBtnLabel: "Suivante",
    prevBtnLabel: "Précedente",
  },
  step4: {
    label: "Diagnostic",
    stepNumber: 4,
    children: <NextGlobalResult />,
    nextBtnLabel: "Analyser",
    prevBtnLabel: "Précedente",
  },
};

export function NextGlobalDiagnosticScreen() {
  return (
    <VStack className="flex-1 bg-background-primary">
      <Wizard startStep={1}>
        {Object.values(NEXT_GLOBAL_DIAGNOSTIC_WORKFLOW).map(step => (
          <Wizard.Step key={step.stepNumber} {...step} />
        ))}
      </Wizard>
    </VStack>
  );
}
