import { Box } from '@/components/ui/box';
import { Stack, useLocalSearchParams } from 'expo-router';
import { TOOLS_DATA } from '@/src/constants/ui';
import { Center } from '@/components/ui/center';
import {Text} from "@/components/ui/text";
import React from 'react';
import {
  CalculTools,
  ChartTools,
  DiagnosticTools,
  ProtocoleTool,
  TableTools,
  ToolDetailScreenHeader,
} from '@/components/pages/tools';
import { AppetiteTestToolNext } from '@/components/pages/tools/CalculationTools/next';
import { VStack } from '@/components/ui/vstack';

const Tool = () => {
  const { tool: toolCode } = useLocalSearchParams<{ tool: string }>();
  const tool = TOOLS_DATA.find(t => t.code === toolCode);

  const renderTool = (
    code: (typeof TOOLS_DATA)[number]['code'] | undefined
  ) => {
    switch (code) {
      case 'appetite_test_tools':
        return <AppetiteTestToolNext />;
      case 'chart_tools':
        return <ChartTools />;
      case 'tables_tools':
        return <TableTools />;
      case 'protocols_tools':
        return <ProtocoleTool />;
      case 'calculs_tools':
        return <CalculTools />;
      case 'diagnostic_tools':
        return <DiagnosticTools />;

      default:
        return (
          <Center className="flex-1">
            <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
            <Text className="text-center font-body text-xs text-typography-primary_light">
              Aucun outils n'est disponible
            </Text>
          </VStack>
          </Center>
        );
    }
  };

  return (
    <Box className="flex-1 bg-background-secondary">
      <Stack.Screen
        options={{
          title: tool?.name || 'Oops! Tool Not Found',
          headerShown: false,
          animation: 'slide_from_left',
          animationDuration: 500,
          animationMatchesGesture: true,
        }}
      />
      {!['diagnostic_tools', 'calculs_tools','chart_tools','tables_tools'].includes(
        tool?.code as string
      ) && (
        <ToolDetailScreenHeader name={tool?.name || 'Oops! Tool Not Found'} />
      )}

      {renderTool(tool?.code)}
    </Box>
  );
};
export default Tool;
