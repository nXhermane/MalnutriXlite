import {
  PatientHeader,
  PatientControls,
  PatientSelectionAction,
} from '@/components/pages/next_patient';
import { VStack } from '@/components/ui/vstack';
import React from 'react';
import { PatientsPageProvider } from '@/components/pages/next_patient/PatientsPageContext';
import { PatientList } from '@/components/pages/next_patient/PatientList';
import { PatientFilterModal } from '@/components/pages/next_patient/PatientFilterModal';

export default function Patients() {
  return (
    <PatientsPageProvider>
      <React.Fragment>
        <VStack className={'flex-1 bg-background-primary'}>
          <PatientHeader />
          <PatientControls />
          <PatientList />
          <PatientFilterModal />
        </VStack>
        <PatientSelectionAction />
      </React.Fragment>
    </PatientsPageProvider>
  );
}
