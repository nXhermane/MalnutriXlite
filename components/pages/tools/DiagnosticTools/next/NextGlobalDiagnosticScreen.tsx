import * as React from 'react';
import { useWindowDimensions, BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { VStack } from '@/components/ui/vstack';
import { Wizard, WizardRef, WizardStepProps } from '@/components/custom/Wizard';
import { Suspense, lazy, useRef } from 'react';
import { Loading } from '@/components/custom/Loading';
import { NextGlobalDiagnosticHistory } from './NextGlobalDiagnosticHistory';
import { TabBarItem } from '@/components/pages/shared/TopTabBarItem';
import { router } from 'expo-router';
import { NextGlobalAnthropometricStep } from './NextGlobalAnthropometricStep';
import { NextGlobalBiologicalStep } from './NextGlobalBiologicalStep';
import { NextGlobalClinicalStep } from './NextGlobalClinicalStep';
import { NextGlobalResult } from './NextGlobalResult';

// Lazy loading des steps pour améliorer les performances
// const NextGlobalAnthropometricStep = lazy(() => import("./NextGlobalAnthropometricStep").then(module => ({ default: module.NextGlobalAnthropometricStep })));
// const NextGlobalClinicalStep = lazy(() => import("./NextGlobalClinicalStep").then(module => ({ default: module.NextGlobalClinicalStep })));
// const NextGlobalBiologicalStep = lazy(() => import("./NextGlobalBiologicalStep").then(module => ({ default: module.NextGlobalBiologicalStep })));
// const NextGlobalResult = lazy(() => import("./NextGlobalResult").then(module => ({ default: module.NextGlobalResult })));

export const NEXT_GLOBAL_DIAGNOSTIC_WORKFLOW: Record<string, WizardStepProps> =
  {
    step1: {
      label: 'Calcule Anthropométrique',
      stepNumber: 1,
      children: (
        <Suspense fallback={<Loading />}>
          <NextGlobalAnthropometricStep />
        </Suspense>
      ),
      nextBtnLabel: 'Suivante',
    },
    step2: {
      label: 'Données cliniques',
      stepNumber: 2,
      children: (
        <Suspense fallback={<Loading />}>
          <NextGlobalClinicalStep />
        </Suspense>
      ),
      nextBtnLabel: 'Suivante',
      prevBtnLabel: 'Précedente',
    },
    step3: {
      label: 'Données biologiques',
      stepNumber: 3,
      children: (
        <Suspense fallback={<Loading />}>
          <NextGlobalBiologicalStep />
        </Suspense>
      ),
      nextBtnLabel: 'Analyser',
      prevBtnLabel: 'Précedente',
    },
    step4: {
      label: 'Diagnostic',
      stepNumber: 4,
      children: (
        <Suspense fallback={<Loading />}>
          <NextGlobalResult />
        </Suspense>
      ),
      hideNextBtn: false,
      nextBtnLabel: 'Sauvegarder',
      prevBtnLabel: 'Précedente',
    },
  };

const renderScene = SceneMap({
  first: () => (
    <VStack className="flex-1 bg-background-primary">
      <Wizard startStep={1} ref={useRef<WizardRef>(null)}>
        {Object.values(NEXT_GLOBAL_DIAGNOSTIC_WORKFLOW).map(step => (
          <Wizard.Step key={step.stepNumber} {...step} />
        ))}
      </Wizard>
    </VStack>
  ),
  second: NextGlobalDiagnosticHistory,
});

const routes = [
  { key: 'first', title: 'Calcul' },
  { key: 'second', title: 'Historique' },
];

export function NextGlobalDiagnosticScreen() {
  const layout = useWindowDimensions();
  const [index, setIndex] = React.useState(0);
  const navigation = useNavigation();

  React.useEffect(() => {
    const backAction = () => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        router.back();
      }
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [navigation]);

  return (
    <TabView
      navigationState={{ index, routes }}
      renderScene={renderScene}
      onIndexChange={setIndex}
      initialLayout={{ width: layout.width }}
      renderTabBar={tabBarProps => (
        <TabBar
          {...tabBarProps}
          renderTabBarItem={({ key, ...otherProps }) => (
            <TabBarItem {...otherProps} key={key} />
          )}
        />
      )}
    />
  );
}
