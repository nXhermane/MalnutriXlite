import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useFirebaseAuth } from "@/src/context";
import { getGreetingWithName } from "@/utils";
import React from "react";

export function GreetingSession() {
  const { user } = useFirebaseAuth();
  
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
