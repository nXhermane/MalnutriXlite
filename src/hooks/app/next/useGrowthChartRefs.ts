import { usePediatricApp } from "@/adapter";
import { useQuery } from "@tanstack/react-query";
const GROWTH_CHARTS_QUERY_KEY = ['growths_charts'];
export function useGrowthChartRefs() {
    const {
        evaluationServices: { growthChart }
    } = usePediatricApp();
    return useQuery({
        queryKey: GROWTH_CHARTS_QUERY_KEY,
        queryFn: async () => {
            const result = await growthChart.get({})
            if ('data' in result) {
                return result.data
            }

            throw new Error(
                JSON.parse(result.content) || 'Échec de la récupération des données des courbes de croissance'
            );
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