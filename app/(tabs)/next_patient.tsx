import {
  PatientHeader,
  PatientControls,
  PatientSelectionAction,
  AddPatientFab,
  PatientFilterModal,
  PatientList,
  PatientsPageProvider,
  AddPatientModal,
} from '@/components/pages/next_patient';
import { VStack } from '@/components/ui/vstack';
import React from 'react';


export default function Patients() {
  return (
    <PatientsPageProvider>
      <React.Fragment>
        <VStack className={'flex-1 bg-background-primary'}>
          <PatientHeader />
          <PatientControls />
          <PatientList />
          <PatientFilterModal />
          <AddPatientFab />
          <PatientSelectionAction />
          <AddPatientModal />
        </VStack>
      </React.Fragment>
    </PatientsPageProvider>
  );
}
