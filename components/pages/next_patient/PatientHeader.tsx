import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import React, { memo } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageState,
} from './PatientsPageContext';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { Search, SearchX } from 'lucide-react-native';

export const PatientHeader: React.NamedExoticComponent = memo(() => {
  const { showControls } = usePatientsPageState();
  const { toggleControlsVisibility } = usePatientsPageActions();

  return (
    <React.Fragment>
      <HStack
        className={
          'pt-safe dark:elevation-md h-v-18 items-center justify-between bg-background-secondary px-4'
        }
      >
        <Box>
          <Text className="font-h3 text-xl font-semibold text-typography-primary">
            Mes Patients
          </Text>
        </Box>
        <Box>
          <Pressable onPress={toggleControlsVisibility}>
            <Icon
              as={showControls ? SearchX : Search}
              size="md"
              className="text-typography-primary"
            />
          </Pressable>
        </Box>
      </HStack>
    </React.Fragment>
  );
});
