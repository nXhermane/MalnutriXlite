import { FakeBlur } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { X } from 'lucide-react-native';
import React, { memo } from 'react';

export type ToolDrawerNavigatorContentProps = DrawerContentComponentProps;

export const ToolDrawerNavigatorContent: React.NamedExoticComponent<ToolDrawerNavigatorContentProps> =
  memo<ToolDrawerNavigatorContentProps>(
    ({ descriptors, navigation, state }) => {
      return (
        <VStack className="h-[70%] w-full">
          <VStack className="absolute right-0 h-full w-[80%] justify-center overflow-hidden rounded-r-2xl rounded-bl-full rounded-tl-2xl">
            <FakeBlur className="h-full items-center gap-3 px-4 pt-[35%]">
              <Pressable
                className="rounded-full bg-primary-c_light p-1"
                onPress={() => navigation.closeDrawer()}
              >
                <Icon as={X} className="h-5 w-5 text-white" />
              </Pressable>
              {state.routes.map((route, index) => {
                const { name, key } = route;
                const isFocused = state.index === index;
                const options = descriptors[key].options;
                const label = options.title ?? name;
                return (
                  <ToolDrawerNavigatorContentItem
                    key={key}
                    label={label}
                    isActive={isFocused}
                    onPress={() => {
                      navigation.navigate(name);
                    }}
                  />
                );
              })}
            </FakeBlur>
          </VStack>
        </VStack>
      );
    }
  );

export interface ToolDrawerNavigatorContentItemProps {
  label: string;
  isActive: boolean;
  onPress?: () => void;
}

export const ToolDrawerNavigatorContentItem: React.NamedExoticComponent<ToolDrawerNavigatorContentItemProps> =
  memo<ToolDrawerNavigatorContentItemProps>(
    ({ label, isActive, onPress = () => {} }) => {
      return (
        <Pressable onPress={onPress}>
          <HStack
            className={`h-v-10 items-center justify-center rounded-xl border-[1px] px-4 ${
              isActive
                ? 'border-primary-c_light/10 bg-primary-c_light dark:bg-primary-c_light/5'
                : 'border-primary-border/5 bg-background-secondary'
            }`}
          >
            <Text
              className={`w-full text-left font-h4 text-sm font-medium ${
                isActive
                  ? 'text-white dark:text-primary-c_light'
                  : 'text-typography-primary_light'
              }`}
            >
              {label}
            </Text>
          </HStack>
        </Pressable>
      );
    }
  );
