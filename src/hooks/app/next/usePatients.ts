import { usePediatricApp } from "@/adapter";
import { PatientDto } from "@/core/patient";
import { useQuery } from "@tanstack/react-query";

const PATIENTS_QUERY_KEY = ['patients'];
export function usePatients() {
    const { patientService } = usePediatricApp();
    return useQuery<PatientDto[], Error>({
        queryKey: PATIENTS_QUERY_KEY,
        queryFn: async () => {
            const result = await patientService.get({});
            if ("data" in result) {
                return result.data;
            }
            throw new Error(JSON.parse(result.content) || 'Échec de la récupération des laits');
        },

        // `staleTime`: La durée pendant laquelle les données sont considérées comme "fraîches".
        // Pendant ce temps, aucun appel réseau ne sera refait en arrière-plan.
        // Ici, 5 minutes.
        staleTime: 1000 * 60 * 5,

        // `gcTime` (anciennement cacheTime): La durée pendant laquelle les données inactives restent en cache.
        // Après 10 minutes sans qu'aucun composant n'utilise cette requête, les données seront supprimées.
        gcTime: 1000 * 60 * 10,
    });
}