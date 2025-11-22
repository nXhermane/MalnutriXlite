import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { AlertTriangle, Wifi, Check, X, NotebookPen } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { memo } from "react";

interface ImportantInfoCardProps {
    currentState: string;
    completedStages: number;
    failedStages: number;
    totalStages: number;
}

export const ImportantInfoCard = memo<ImportantInfoCardProps>(({
    currentState,
    completedStages,
    failedStages,
    totalStages,
}) => {
    const getInfoMessage = () => {
        if (currentState === 'error') {
            return "Une erreur s'est produite. Les données déjà chargées sont préservées.";
        }
        if (failedStages > 0) {
            return `${failedStages} étape(s) ont échoué mais ${completedStages} sont réussies.`;
        }
        if (currentState === 'in_process') {
            return "Ne fermez pas l'application pendant l'initialisation.";
        }
        if(currentState === 'start') {
            return "Ne fermez pas l'application pendant l'initialisation. Assurez-vous d'avoir une connexion Internet stable."
        }
        return `Progression: ${completedStages}/${totalStages} étapes terminées.`;
    };

    const getIcon = () => {
        if (currentState === 'error' || failedStages > 0) {
            return AlertTriangle;
        }
        if (currentState === 'in_process') {
            return Wifi;
        }
        if(currentState === 'start') {
            return NotebookPen
        }
        return Check;
    };

    const getBackgroundColor = () => {
        if (currentState === 'error' || failedStages > 0) {
            return 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
        }
        if (currentState === 'in_process') {
            return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
        }
        if(currentState === 'start') {
            return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
        }
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    };

    const getTextColor = () => {
        if (currentState === 'error' || failedStages > 0) {
            return 'text-orange-700 dark:text-orange-300';
        }
        if (currentState === 'in_process') {
            return 'text-blue-700 dark:text-blue-300';
        }
        if(currentState === 'start') {
            return 'text-blue-700 dark:text-blue-300'
        }
        return 'text-green-700 dark:text-green-300';
    };

    const IconComponent = getIcon();

    return (
        <Box
            className={`w-full rounded-xl border px-4 py-3 ${getBackgroundColor()}`}
        >
            <HStack className="items-center gap-3">
                <Icon as={IconComponent} className={`h-5 w-5 ${getTextColor()}`} />
                <VStack className="flex-1">
                    <Text className={`text-sm font-medium ${getTextColor()}`}>
                        Information importante
                    </Text>
                    <Text className={`text-xs ${getTextColor()} opacity-80`}>
                        {getInfoMessage()}
                    </Text>
                </VStack>
            </HStack>

            {/* Statistiques détaillées */}
            {(completedStages > 0 || failedStages > 0) && (
                <HStack className="mt-2 gap-4">
                    {completedStages > 0 && (
                        <HStack className="items-center gap-1">
                            <Icon as={Check} className="h-3 w-3 text-green-600" />
                            <Text className="text-xs text-green-700 dark:text-green-300">
                                {completedStages} réussie(s)
                            </Text>
                        </HStack>
                    )}
                    {failedStages > 0 && (
                        <HStack className="items-center gap-1">
                            <Icon as={X} className="h-3 w-3 text-red-600" />
                            <Text className="text-xs text-red-700 dark:text-red-300">
                                {failedStages} échouée(s)
                            </Text>
                        </HStack>
                    )}
                </HStack>
            )}
        </Box>
    );
})