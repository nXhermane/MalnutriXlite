import { usePediatricApp } from '@/adapter';
import { MilkDto } from '@/core/nutrition_care/application/dtos/next';
import { useQuery } from '@tanstack/react-query';

/**
 * La clé de requête (query key) est un tableau qui identifie de manière unique cette requête.
 * TanStack Query l'utilise pour mettre en cache, rafraîchir et partager les données.
 */
const MILKS_QUERY_KEY = ['milks'];

/**
 * Hook pour récupérer la liste des laits en utilisant TanStack Query.
 *
 * @returns Le résultat de la requête de `useQuery`, incluant :
 * - `data`: La liste des laits en cas de succès (sera `undefined` pendant le chargement).
 * - `isLoading`: Booléen, true uniquement pendant le tout premier chargement (pas de données en cache).
 * - `isFetching`: Booléen, true pendant un rafraîchissement en arrière-plan.
 * - `isError`: Booléen, true si la requête a échoué.
 * - `error`: L'objet erreur en cas d'échec.
 * - `refetch`: Une fonction pour redéclancher manuellement la requête.
 */
export function useMilks() {
  const {
    nutritionCareServices: { nextMilk },
  } = usePediatricApp();
  return useQuery<MilkDto[], Error>({
    queryKey: MILKS_QUERY_KEY,
    queryFn: async () => {
      const result = await nextMilk.get({});

      if ('data' in result) {
        return result.data;
      }

      throw new Error(
        JSON.parse(result.content) || 'Échec de la récupération des laits'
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
