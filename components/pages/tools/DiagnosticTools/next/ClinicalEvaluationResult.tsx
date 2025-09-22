import { usePediatricApp } from "@/adapter";
import { ClinicalEvaluationResultDto } from "@/core/evaluation/application/dtos/next/clinical";
import React, { useCallback, useEffect, useMemo, useState } from "react";

export interface ClinicalEvaluationResultProps {
  data: ClinicalEvaluationResultDto[];
}
export const ClinicalEvaluationResult: React.FC<
  ClinicalEvaluationResultProps
> = ({ data }) => {
  const presentClinicalSign: ClinicalEvaluationResultDto[] = data.filter(
    (result) => result.isPresent
  );


  return <React.Fragment></React.Fragment>;
};


export interface ClinicalInterpretationItemProps  {

}

export const ClinicalInterpretationItem: React.FC<ClinicalInterpretationItemProps> = (props) => {
   const {diagnosticServices: {nextClinicalAnalysis}} =usePediatricApp()
   const clinicalInterpretationResult = useMemo(async () => {

    const result = nextClinicalAnalysis.interpret({context: })
   },[props])

    return <React.Fragment></React.Fragment>
}