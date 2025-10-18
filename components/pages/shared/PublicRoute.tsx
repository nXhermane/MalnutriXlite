import { useFirebaseAuth, useGoogleAuth } from "@/src/context";
import { Redirect } from "expo-router";
import { PropsWithChildren } from "react";

export function PublicRoute({ children }: PropsWithChildren) {
  const { user } = useFirebaseAuth();
  if (user != null) {
    return <Redirect href="/(tabs)" />;
  }
  return children;
}
