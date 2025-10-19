import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import React, { memo } from 'react';
import { usePatientsPage } from './PatientsPageContext';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { EyeIcon, EyeOffIcon } from 'lucide-react-native';

export const PatientHeader: React.NamedExoticComponent = memo(() => {
  const { showControls, toggleControlsVisibility } = usePatientsPage();

  return (
    <React.Fragment>
      <HStack
        className={
          'pt-safe h-v-18 dark:elevation-md items-center justify-between bg-background-secondary px-4'
        }
      >
        <Box>
          <Text className="font-h3 text-xl font-semibold text-typography-primary">
            Patients
          </Text>
        </Box>
        <Box>
          <Pressable onPress={toggleControlsVisibility}>
            <Icon
              as={showControls ? EyeIcon : EyeOffIcon}
              size="md"
              className="text-typography-primary"
            />
          </Pressable>
        </Box>
      </HStack>
    </React.Fragment>
  );
});
