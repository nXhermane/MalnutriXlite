import React from 'react';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import { AppLogo } from '@/components/custom';
import { Pressable } from '@/components/ui/pressable';
import { useUI } from '@/src/context';
import { Moon, Sun } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

export const ToolsScreenHeader = () => {
  const { colorMode, handleColorMode } = useUI();
  return <React.Fragment>
    <HStack
      className={
        'p-safe dark:elevation-md h-v-18 w-full items-center justify-between bg-background-secondary'
      }
    >
      <HStack
        className={
          'items-center w-full justify-between border-b-[0.4px] border-white/10 px-4 pb-2'
        }
      >
        <Box>
          <HStack className="items-center">
            <AppLogo className="h-6 w-6" />
            <Text className="font-logo text-xl font-bold dark:text-white text-black">
              Malnutrix
            </Text>
          </HStack>
        </Box>
        <Pressable onPress={() => handleColorMode()}>
          <Icon as={colorMode === 'dark' ? Sun : Moon} className={'h-6 w-6'} />
        </Pressable>
      </HStack>

    </HStack>
  </React.Fragment>
};