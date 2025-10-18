import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useFirebaseAuth } from "@/src/context";
import React from "react";

export function GreetingSession() {
  const { user } = useFirebaseAuth();
  const getGreetingWithName = (name: string): string => {
    const hour = new Date().getHours();
    let greeting: string;
  
  if (hour >= 3 && hour < 6) {
    // Très tôt le matin (minuit à 6h)
    greeting = "Bonjour";
  } else if (hour >= 6 && hour < 18) {
    // Journée normale (6h à 18h)
    greeting = "Bonjour";
  } else {
    // Soirée (18h à minuit)
    greeting = "Bonsoir";
  }
    return `${greeting} ${name ?? "User"}`;
  };
  return (
    <VStack className={""}>
      <Heading
        className={"font-h2 text-lg font-semibold text-typography-primary"}
      >
        {getGreetingWithName(user?.displayName!)}
      </Heading>
      <Text
        className={
          "font-body text-sm font-normal text-typography-primary_light"
        }
      >
        Diagnostic nutritionnel pédiatrique
      </Text>
    </VStack>
  );
}
