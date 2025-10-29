import { useGoogleAuth } from '@/src/context';
import { Redirect } from 'expo-router';
import { PropsWithChildren } from 'react';
import { useFirebaseAuth } from '../../../src/context/FirebaseAuthContext';

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { user } = useFirebaseAuth();
  if (user === null) {
    return <Redirect href={'/onboarding'} />;
  }
  return children;
}
