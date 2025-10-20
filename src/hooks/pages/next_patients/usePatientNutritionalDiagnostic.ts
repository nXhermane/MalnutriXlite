import { AggregateID } from "@/core/shared";
import { useAsyncData } from "../../utils";
import { usePediatricApp } from "@/adapter";

export function usePatientNutritionalDiagnostic(patientIdOrId: AggregateID) {
    const { evaluationServices: { nutritionalDiagnostic } } = usePediatricApp()
    return useAsyncData(async () => {
        const result = await nutritionalDiagnostic.getNext({ patientIdOrId })
        if ("data" in result) {
            return result.data[0]
        }
        throw new Error(JSON.parse(result.content))
    }, [patientIdOrId, nutritionalDiagnostic])
}