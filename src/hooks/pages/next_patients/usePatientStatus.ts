import { AggregateID } from "@/core/shared";
import { usePatientNutritionalDiagnostic } from "./usePatientNutritionalDiagnostic";
import { useEffect, useState } from "react";
import { DIAGNOSTIC_CODES } from "@/core/constants";
export enum PatientItemStatus {
  NO_FOLLOW = 'no_follow',
  NORMAL = 'normal',
  RISK = 'risk',
  ATTENTION = 'attention',
}
export function usePatientStatus (patientId:AggregateID) {
   const [status, setStatus] = useState<PatientItemStatus>(
      PatientItemStatus.NO_FOLLOW
    );
    const { data: diagnostic,...otherProps } =
      usePatientNutritionalDiagnostic(patientId);

    useEffect(() => {
      if (diagnostic != undefined && diagnostic.result) {
        const isAttention = diagnostic.result.globalDiagnostics.some(
          ({ code }) =>
            [
              DIAGNOSTIC_CODES.SEVERE_ACUTE_MALNUTRITION,
              DIAGNOSTIC_CODES.SEVERE_CHRONIC_MALNUTRITION,
              DIAGNOSTIC_CODES.SEVERE_UNDERWEIGHT,
              DIAGNOSTIC_CODES.OBESITY,
            ].includes(code as any)
        );
        const isRisk = diagnostic.result.globalDiagnostics.some(({ code }) =>
          [
            DIAGNOSTIC_CODES.MODERATE_ACUTE_MALNUTRITION,
            DIAGNOSTIC_CODES.MODERATE_CHRONIC_MALNUTRITION,
            DIAGNOSTIC_CODES.MODERATE_UNDERWEIGHT,
          ].includes(code as any)
        );
        setStatus(
          isAttention
            ? PatientItemStatus.ATTENTION
            : isRisk
              ? PatientItemStatus.RISK
              : PatientItemStatus.NORMAL
        );
      }
    }, [diagnostic]);

    return {status,...otherProps}
}