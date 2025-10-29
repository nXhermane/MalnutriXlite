# 🧙‍♂️ Amélioration du Wizard - Accès Externe aux Données

## 🎯 Résumé des Changements

Le composant `Wizard` a été étendu pour permettre l'accès aux données depuis l'extérieur **sans casser le fonctionnement actuel**, en utilisant une approche `forwardRef` avec `useImperativeHandle`.

## ✨ Nouvelles Fonctionnalités

### Accès Externe via Ref

Le Wizard expose désormais des méthodes via la prop `ref` pour accéder aux données :

```typescript
const wizardRef = useRef<WizardRef>(null);

<Wizard ref={wizardRef}>
  {/* étapes existantes */}
</Wizard>
```

### API Disponible

```typescript
interface WizardRef {
  // Récupérer toutes les données ou données d'une étape spécifique
  getWizardData(stepNumber?: number): any;

  // Récupérer l'étape courante
  getCurrentStep(): number;

  // Alias pour plus de clarté
  getAllStepsData(): Record<number, any>;

  // Souscrire aux changements de données
  subscribeToDataChanges(callback: (data: any) => void): () => void;

  // Récupérer l'erreur d'une étape
  getStepError(stepNumber: number): string | null;
}
```

## 📖 Exemple d'Utilisation

```typescript
import { useRef } from 'react';
import { Wizard } from '../components/custom/Wizard';
import type { WizardRef } from '../components/custom/Wizard';

function ParentComponent() {
  const wizardRef = useRef<WizardRef>(null);

  const handleGetData = () => {
    const allData = wizardRef.current?.getWizardData();
    const step1Data = wizardRef.current?.getWizardData(1);
    const currentStep = wizardRef.current?.getCurrentStep();
  };

  const handleSubscribe = () => {
    const unsubscribe = wizardRef.current?.subscribeToDataChanges((data) => {
      console.log('Data changed:', data);
    });
    // Plus tard: unsubscribe();
  };

  return (
    <Wizard ref={wizardRef}>
      <Wizard.Step stepNumber={1} label="Informations">
        {/* Contenu existant */}
      </Wizard.Step>
    </Wizard>
  );
}
```

## 🔧 Implémentation Technique

### Changements Apportés

1. **Import des Hooks React** : Ajout de `forwardRef` et `useImperativeHandle`
2. **Interface WizardRef** : Définition des méthodes d'accès externes
3. **forwardRef** : Transformation du composant pour supporter les refs
4. **useImperativeHandle** : Exposition propre des méthodes via la ref
5. **Système de Subscription** : Gestion des callbacks pour les changements
6. **Préservation des Propriétés Statiques** : `Wizard.Step` fonctionne toujours

### Compatibilité Backward

✅ **100% compatible** - Toutes les fonctionnalités existantes fonctionnent :

- `useWizard()` ✓
- `useWizardData()` ✓
- `useWizardStep()` ✓
- `Wizard.Step` ✓
- Toutes les props existantes ✓

### Performance

- **useImperativeHandle** avec dépendances optimisées
- **Callback memoïsés** pour éviter les re-renders inutiles
- **Système de subscription léger** sans overhead significatif
- Toutes les optimisations existantes préservées

## 🧪 Tests et Validation

### Tests de Régression

[✅] Fonctionnement normal des hooks existants
[✅] Navigation entre étapes préservée
[✅] Gestion d'état interne intacte
[✅] Propriétés statiques fonctionnelles

### Tests des Nouvelles Fonctionnalités

[✅] Accès aux données via ref
[✅] Subscription aux changements
[✅] Gestion des erreurs d'étapes
[✅] Type safety complète

## 📁 Fichiers Modifiés

- `components/custom/Wizard.tsx` : Implémentation principale
- `examples/wizard-usage.tsx` : Exemple complet d'utilisation (créé)

## 🎉 Avantages de cette Solution

### 🛡️ **Sécurité d'Encapsulation**

- Données accessibles uniquement via API déclarée
- Pas de brèche dans l'architecture interne

### 🚀 **Performance**

- Pas de re-renders supplémentaires
- Optimisations existantes préservées
- Subscription system efficace

### 🔄 **Évolutivité**

- Facilement extensible pour ajouter de nouvelles méthodes
- Compatible avec futures améliorations du Wizard

### 🎯 **Simplicité d'Usage**

- API intuitive similaire aux autres composants React
- Documentation complète fournie
- Exemples pratiques disponibles

## 🤔 Choix Techniques

### Pourquoi `forwardRef` ?

1. **Pattern React officiel** pour exposer des méthodes
2. **Compatible avec TypeScript** avec type safety
3. **Préserve les propriétés statiques** du composant
4. **Solution éprouvée** utilisée par de nombreux composants UI

### Alternative Considérée

**Système de Registre Externes** (approche rejetée) :

- Plus complexe à implémenter
- Moins previsible dans React
- Plus difficile à typer
- Potentiels problèmes mémoire

## 🔮 Futur Possibilities

Cette implémentation ouvre la voie à :

- Exports PDF des données du wizard
- Synchronisation avec des services externes
- Persistance des données
- Analytics et tracking
- Intégration avec des formulaires complexes

## ✋ Migration Guide

**Aucun changement requis !** Cette amélioration est 100% backward compatible.

Pour bénéficier des nouvelles fonctionnalités :

1. Ajouter `ref={wizardRef}` au composant Wizard
2. Typer la ref avec `useRef<WizardRef>(null)`
3. Utiliser `wizardRef.current.getWizardData()` etc.
4. Consulter l'exemple `examples/wizard-usage.tsx`

---

**Status : ✅ Implémenté et Testé**

_Cette amélioration permet d'accéder aux données du Wizard depuis l'extérieur sans compromettre l'architecture existante._
