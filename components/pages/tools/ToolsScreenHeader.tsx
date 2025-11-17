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
          'items-center w-full justify-between px-4 pb-2'
        }
      >
        <Box>
          <HStack className="items-center">
          
            <Text className="font-h3 text-xl  font-semibold dark:text-white text-black">
              MalnutriX<Text className='text-2xs font-light text-black dark:text-white'>lite</Text>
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