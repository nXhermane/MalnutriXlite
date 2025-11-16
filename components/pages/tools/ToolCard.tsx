import { CardPressEffect } from '@/components/custom/motion';
import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { ChevronRight, icons } from 'lucide-react-native';
import { MotiView } from 'moti';
import React, { useState } from 'react';

export interface ToolCardProps {
  name: string;
  desc: string;
  iconName: keyof typeof icons;
  onPress?: () => void;
}

const ToolCardComponent: React.FC<ToolCardProps> = ({
  name,
  desc,
  iconName,
  onPress = () => { },
}) => {
  const LucideIcon = icons[iconName];
  const [pressed, setPressed] = useState<boolean>(false);

  return (
    <CardPressEffect
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
    >
      <VStack
        className={
          'rounded-lg bg-background-secondary px-3 py-3 gap-2 border-[0.5px] border-primary-border/10'
        }
      >
        <HStack className='items-center justify-between'>
          <Box
            className={
              'h-10 w-10 items-center justify-center rounded-lg bg-primary-c_light/10'
            }
          >
            <Icon as={LucideIcon} className={'text-primary-c_light'} />
          </Box>
          <MotiView
            from={{ translateX: 0 }}
            transition={{
              type: 'timing',
              duration: 200,
            }}
            animate={{ translateX: pressed ? 10 : 0 }}
            className={'items-end justify-center'}
          >
            <Icon as={ChevronRight} />
          </MotiView>
        </HStack>

        <VStack className="flex-1 gap-1">
          <Heading
            className={'font-h4 text-base font-medium text-typography-primary'}
          >
            {name}
          </Heading>
          <Text className={'font-light text-xs text-typography-primary_light'}>
            {desc}
          </Text>
        </VStack>

      </VStack>
    </CardPressEffect>
  );
};

export const ToolCard = React.memo(ToolCardComponent);
