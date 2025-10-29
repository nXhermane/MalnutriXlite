import { usePediatricApp } from '@/adapter';
import { useQuery } from '@tanstack/react-query';

const MEDICINES_QUERY_KEY = ['medicines'];
export function useMedicines() {
  const {
    nutritionCareServices: { nextMedicine },
  } = usePediatricApp();
  return useQuery({
    queryKey: MEDICINES_QUERY_KEY,
    queryFn: async () => {
      const result = await nextMedicine.get({});
      if ('data' in result) {
        return result.data;
      }

      throw new Error(
        JSON.parse(result.content) || 'Échec de la récupération des medicaments'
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
