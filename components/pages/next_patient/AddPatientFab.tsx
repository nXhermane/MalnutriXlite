import { Fab, FabIcon } from '@/components/ui/fab';
import { Plus } from 'lucide-react-native';
import React, { memo } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageSelectors,
} from './PatientsPageContext';
import { MotiView, motify } from 'moti';

export const AddPatientFab: React.NamedExoticComponent = memo(() => {
  const { selectedCount } = usePatientsPageSelectors();
  const { toggleAddPatientBottomSheet } = usePatientsPageActions();
  if (selectedCount != 0) return null;
  const MotiFab = motify(Fab)();
  return (
    <React.Fragment>
      <MotiFab
        from={{
          translateY: 50,
          opacity: 0.1,
        }}
        animate={{
          translateY: 0,
          opacity: 1,
        }}
        transition={{
          type: 'spring',
          duration: 500,
        }}
        exit={{ translateY: -50 }}
        exitTransition={{
          type: 'timing',
          delay: 300,
        }}
        className="bg-primary-c_light"
        onPress={() => toggleAddPatientBottomSheet()}
      >
        <FabIcon as={Plus} size={'md'} className="text-white" />
      </MotiFab>
    </React.Fragment>
  );
});
