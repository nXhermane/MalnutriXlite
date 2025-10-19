import {
  PatientHeader,
  PatientControls,
} from '@/components/pages/next_patient';
import { VStack } from '@/components/ui/vstack';
import React from 'react';
import { PatientsPageProvider } from '@/components/pages/next_patient/PatientsPageContext';

export default function Patients() {
  return (
    <PatientsPageProvider>
      <React.Fragment>
        <VStack className={'flex-1 bg-background-primary'}>
          <PatientHeader />
          <PatientControls />
        </VStack>
      </React.Fragment>
    </PatientsPageProvider>
  );
}
