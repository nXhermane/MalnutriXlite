import { PatientInteractionType } from '@/src/store/patientUiInteraction';
import { uiBus } from '@/uiBus';
import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';

export default function Layout() {
  const { patientdetail } = useLocalSearchParams<{ patientdetail: string }>();

  uiBus.emit('patient:activity:record', {
    id: patientdetail,
    lastInteraction: PatientInteractionType.VIEW,
  });

  return <Stack />;
}
