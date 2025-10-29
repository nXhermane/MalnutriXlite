import React, { memo } from 'react';
import {
  ToolDrawerNavigatorContent,
  ToolDrawerNavigatorHeader,
} from '../../shared';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { VStack } from '@/components/ui/vstack';
import { NavigationIndependentTree } from '@react-navigation/native';
import { NutritionalProductDosageScreen } from './NutritionalProductDosageScreen';
import { MedicineDosageScreen } from './MedicineDosageScreen';

const Drawer = createDrawerNavigator();

export const CalculTools: React.NamedExoticComponent = memo(() => {
  return (
    <React.Fragment>
      <VStack className="flex-1">
        <NavigationIndependentTree>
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
              name="Dosage Produit Nutritionnel"
              component={NutritionalProductDosageScreen}
            />
            <Drawer.Screen
              name="Dosage Médicamenteux"
              component={MedicineDosageScreen}
            />
          </Drawer.Navigator>
        </NavigationIndependentTree>
      </VStack>
    </React.Fragment>
  );
});
