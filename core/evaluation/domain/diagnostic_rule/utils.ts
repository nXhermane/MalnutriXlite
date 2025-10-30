import { DEFAULT_NUTRITIONAL_CONTEXT } from "./contants";
import { NutritionalEvaluationContext } from "./ports";


/**
 * Fusionne le contexte fourni avec les valeurs par défaut
 * Les valeurs fournies dans le contexte ont la priorité sur les valeurs par défaut
 * 
 * @param providedContext - Contexte partiel fourni par l'utilisateur
 * @returns Contexte complet avec toutes les variables nécessaires
 * 
 * @example
 * ```typescript
 * const context = buildEvaluationContext({
 *   [AnthroSystemCodes.WFLH_UNISEX]: -3.5,
 *   [AnthroSystemCodes.AGE_IN_MONTH]: 18,
 *   [AnthroSystemCodes.MUAC]: 110,
 * });
 * // Retourne un contexte complet avec les valeurs fournies et les valeurs par défaut pour le reste
 * ```
 */
export function buildEvaluationContext(
  providedContext: Partial<NutritionalEvaluationContext> = {}
): Required<NutritionalEvaluationContext> {
  return {
    ...DEFAULT_NUTRITIONAL_CONTEXT,
    ...providedContext,
  };
}

/**
 * Valide que toutes les clés du contexte fourni sont valides
 * 
 * @param context - Contexte à valider
 * @returns true si toutes les clés sont valides, false sinon
 */
export function isValidContext(
  context: Partial<NutritionalEvaluationContext>
): boolean {
  const validKeys = Object.keys(DEFAULT_NUTRITIONAL_CONTEXT);
  const providedKeys = Object.keys(context);
  
  return providedKeys.every(key => validKeys.includes(key));
}

/**
 * Récupère uniquement les variables non-nulles du contexte
 * Utile pour afficher ou logger uniquement les valeurs fournies
 * 
 * @param context - Contexte complet
 * @returns Objet contenant uniquement les variables avec des valeurs définies
 */
export function getProvidedVariables(
  context: Partial<NutritionalEvaluationContext>
): Partial<NutritionalEvaluationContext> {
  const provided: Partial<NutritionalEvaluationContext> = {};
  
  for (const [key, value] of Object.entries(context)) {
    if (value !== undefined && value !== null) {
      provided[key as keyof NutritionalEvaluationContext] = value;
    }
  }
  
  return provided;
}

// /**
//  * Exemple d'utilisation
//  */
// export const exampleUsage = () => {
//   // Cas 1: Malnutrition aiguë sévère
//   const severeAcuteMalnutritionContext = buildEvaluationContext({
//     [AnthroSystemCodes.WFLH_UNISEX]: -3.5,
//     [AnthroSystemCodes.AGE_IN_MONTH]: 18,
//     [AnthroSystemCodes.MUAC]: 110,
//   });

//   // Cas 2: Enfant avec œdèmes
//   const edemaContext = buildEvaluationContext({
//     [AnthroSystemCodes.AGE_IN_MONTH]: 24,
//     [CLINICAL_SIGNS.EDEMA]: ConditionResult.True,
//   });

//   // Cas 3: État nutritionnel normal
//   const normalContext = buildEvaluationContext({
//     [AnthroSystemCodes.WFLH_UNISEX]: 0.5,
//     [AnthroSystemCodes.AGE_IN_MONTH]: 30,
//     [AnthroSystemCodes.MUAC]: 130,
//     [AnthroSystemCodes.HFA]: -0.5,
//     [AnthroSystemCodes.WFA]: 0,
//   });

//   return {
//     severeAcuteMalnutritionContext,
//     edemaContext,
//     normalContext,
//   };
// };