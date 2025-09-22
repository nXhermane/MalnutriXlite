import { VStack } from "@/components/ui/vstack";
import React from "react";
import { ClinicalEvaluationPanel } from "./ClinicalEvaluationPanel";

export interface ClinicalEvaluationScreenProps {

}
export const ClinicalEvaluationScreen: React.FC<ClinicalEvaluationScreenProps> = (props) => {
  
    return <VStack className="bg-background-primary flex-1 items-center justify-between">
        <ClinicalEvaluationPanel />
    </VStack>
}