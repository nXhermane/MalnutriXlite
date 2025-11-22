import { InitComponent } from "@/components/pages/init";
import { VStack } from "@/components/ui/vstack";
import { Stack } from "expo-router";
import React from "react";

export default function Init() {
  return <React.Fragment>
    <Stack.Screen options={{
      animation: 'flip',
      animationDuration: 400,
      animationTypeForReplace: 'push',
    }} />
    <VStack className="bg-background-primary flex-1">
      <InitComponent />
    </VStack>
  </React.Fragment>
}