import { AggregateID } from "@/core/shared";
import { useAsync } from "../../utils";
import { usePediatricApp } from "@/adapter";

export function useDeletePatients(patientIds: AggregateID[]) {
    const { patientService } = usePediatricApp()
    return useAsync(async () => {
        const results = await Promise.all(patientIds.map(id => patientService.delete({ id })))
        for (const result of results) {
            if ("content" in result) {
                throw new Error(JSON.parse(result.content));
            }
        }
        return true;
    }, [patientService,patientIds])
}