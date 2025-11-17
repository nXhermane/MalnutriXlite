import { DrawerHeaderProps } from '@react-navigation/drawer';
import React, { memo } from 'react';
import { StackScreenHeader } from './StackScreenHeader';
import { VStack } from '@/components/ui/vstack';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { Menu, PanelLeft, PanelRight } from 'lucide-react-native';

export type ToolDrawerNavigatorHeaderProps = DrawerHeaderProps;

export const ToolDrawerNavigatorHeader: React.FC<ToolDrawerNavigatorHeaderProps> =
  memo<ToolDrawerNavigatorHeaderProps>(({ route, navigation }) => {
    return (
      <StackScreenHeader
        name={route?.name}
        right={
          <VStack className="h-full items-center justify-center">
            <Pressable className="" onPress={() => navigation.toggleDrawer()}>
              <Icon as={PanelRight} className="h-5 w-5 text-typography-primary" />
            </Pressable>
          </VStack>
        }
      />
    );
  });
