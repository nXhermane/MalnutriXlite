import {
  PatientHeader,
  PatientControls,
  PatientSelectionAction,
  AddPatientFab,
  PatientFilterModal,
  PatientList,
  PatientsPageProvider,
  AddPatientModal,
  usePatientsPageState,
  usePatientsPageActions,
} from '@/components/pages/next_patient';
import { VStack } from '@/components/ui/vstack';
import React from 'react';

export default function Patients() {
  return (
    <PatientsPageProvider>
      <React.Fragment>
        <VStack className={'flex-1 bg-background-primary'}>
          <Main />
        </VStack>
      </React.Fragment>
    </PatientsPageProvider>
  );
}

const Main = () => {
  const { showAddPatientBottomSheet } = usePatientsPageState();
  const { toggleAddPatientBottomSheet } = usePatientsPageActions();
  return (
    <React.Fragment>
      <PatientHeader />
      <PatientControls />
      <PatientList />
      <PatientFilterModal />
      <AddPatientFab />
      <PatientSelectionAction />
      <AddPatientModal
        isVisible={showAddPatientBottomSheet}
        onClose={() => {
          toggleAddPatientBottomSheet(false);
        }}
      />
    </React.Fragment>
  );
};
