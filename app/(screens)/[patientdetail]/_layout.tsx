import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';

export default function Layout() {
  const { patientdetail } = useLocalSearchParams<{ patientdetail: string }>();
console.log(patientdetail)

  return <Stack />;
}
