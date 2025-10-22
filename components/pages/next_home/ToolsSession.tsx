import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import React, { memo, useState } from 'react';
import { Pressable } from '@/components/ui/pressable';
import { router } from 'expo-router';
import { Icon } from '@/components/ui/icon';
import { ChevronRight, icons } from 'lucide-react-native';
import { TOOLS_DATA } from '@/src/constants/ui';
import { motify } from 'moti';

export const QuickToolsSession: React.NamedExoticComponent = memo(() => {
  return (
    <React.Fragment>
      <VStack className="w-full flex-1">
        <HStack className="items-center justify-between px-4 py-2">
          <Text className="font-h4 text-base font-medium">Outils rapides</Text>
          {/* <Pressable
            onPress={() => {
              router.push('/(tabs)/next_patient');
            }}
          >
            <HStack className="items-center">
              <Text className="font-h4 text-xs font-medium text-primary-c_light">
                Tous les patients
              </Text>
              <Icon
                as={ChevronRight}
                className="-mb-1 h-4 w-3 text-primary-c_light"
              />
            </HStack>
          </Pressable> */}
        </HStack>
        <VStack className="px-4 py-2">
          <HStack className="flex-wrap gap-3 rounded-xl bg-background-secondary px-3 py-3 border-[0.5px] border-primary-border/5 justify-center">
            {TOOLS_DATA.map((item, index) => (
              <QuickToolsItem
                icon={icons[item.iconName]}
                label={item.name}
                code={item.code}
                key={index}
              />
            ))}
          </HStack>
        </VStack>
      </VStack>
    </React.Fragment>
  );
});

interface QuickToolsItemProps {
  icon: (typeof icons)[keyof typeof icons];
  label: string;
  code: (typeof TOOLS_DATA)[number]['code'];
}

const QuickToolsItem: React.NamedExoticComponent<QuickToolsItemProps> = memo(
  ({ icon, label, code }) => {
    const [pressed, setPressed] = useState<boolean>(false);
    const MotiVStack = motify(Pressable)();
    return (
      <React.Fragment>
        <MotiVStack
          from={{
            scale: 1,
          }}
          animate={{
            scale: pressed ? 0.8 : 1,
          }}
          transition={{
            type: 'timing',
            delay: 300,
          }}
          className="h-v-18 w-[30%]  items-center justify-center gap-1 rounded-lg border-[0.5px] border-primary-c_light/50 bg-primary-c_light/5"
          onPress={() => {
            router.navigate({
              pathname: '/(screens)/tools/[tool]',
              params: {
                tool: code,
              },
            });
          }}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
        >
          <Icon as={icon} className="text-primary-c_light" size={'md'} />
          <Text className="font-h4 font-light text-xs text-typography-primary">
            {label}
          </Text>
        </MotiVStack>
      </React.Fragment>
    );
  }
);
