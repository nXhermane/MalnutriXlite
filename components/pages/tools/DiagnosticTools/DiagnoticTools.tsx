import { NavigationIndependentTree } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import { VStack } from '@/components/ui/vstack';
import { AnthropometricCalculatorScreen } from './AnthropometricCalculatorScreen';
import { BiologicalInterpretationScreen } from './BiologicalInterpretationScreen';
import {
  ToolDrawerNavigatorContent,
  ToolDrawerNavigatorHeader,
} from '../../shared';
import { ClinicalEvaluationScreen as NextClinicalEvaluationScreen } from './next';
import { NextGlobalDiagnosticScreen } from './next/NextGlobalDiagnosticScreen';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
const Drawer = createDrawerNavigator();

export function DiagnosticTools() {
  return (
    <VStack className="flex-1">
      <NavigationIndependentTree>
        <BottomSheetModalProvider>
          <Drawer.Navigator
            screenOptions={{
              headerShown: true,
              header: props => <ToolDrawerNavigatorHeader {...props} />,
              drawerStyle: {
                backgroundColor: 'transparent',
                width: '100%',
              },
              drawerStatusBarAnimation: 'none',
              drawerPosition: 'right',
            }}
            drawerContent={props => <ToolDrawerNavigatorContent {...props} />}
          >
            <Drawer.Screen
              name="Calcul anthropométrique"
              component={AnthropometricCalculatorScreen}
            />
            <Drawer.Screen
              name="Évaluation clinique"
              component={NextClinicalEvaluationScreen}
            />
            <Drawer.Screen
              name="Bilan biologique"
              component={BiologicalInterpretationScreen}
            />
            <Drawer.Screen
              name="Evaluation nutritionnelle"
              component={NextGlobalDiagnosticScreen}
            />
          </Drawer.Navigator>
        </BottomSheetModalProvider>
      </NavigationIndependentTree>
    </VStack>
  );
}
