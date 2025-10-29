/**
 * Utilitaires de comparaison d'objets pour la synchronisation
 */

/**
 * Normalise un objet en triant ses propriétés par ordre alphabétique (récursif)
 * Cela permet une comparaison déterministe indépendante de l'ordre des propriétés
 */
function normalizeObject(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(normalizeObject);
  }

  // Pour les objets, créer un nouvel objet avec les clés triées
  const normalized: any = {};
  Object.keys(obj)
    .sort()
    .forEach(key => {
      normalized[key] = normalizeObject(obj[key]);
    });

  return normalized;
}

/**
 * Compare deux objets en ignorant l'ordre des propriétés
 * Utilise la normalisation pour une comparaison déterministe
 */
export function objectsEqual(a: any, b: any): boolean {
  return (
    JSON.stringify(normalizeObject(a)) === JSON.stringify(normalizeObject(b))
  );
}
