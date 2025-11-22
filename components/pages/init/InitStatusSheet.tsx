import { ActionSheetModal } from "@/components/custom";
import { InitializationPhase, InitializationState } from "@/src/context";
import React from "react";
import { InitPhaseWrapper } from "./InitializationWrapper";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { RotateCcw } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { ImportantInfoCard } from "./InfoCard";

interface InitStatusSheetProps {
    isVisible: boolean;
    onClose: () => void
    overallProgress: number;
    phaseProgress: number;
    statusMessage: string;
    phase: InitializationPhase;
    currentState: InitializationState;
    completedStages: number
    failedStages: number
    totalStages: number
    error: string | null
    retry?: () => void
}

export function InitStatusSheet({ isVisible, currentState, error, onClose, overallProgress, phase, phaseProgress, statusMessage, retry, completedStages, failedStages, totalStages }: InitStatusSheetProps) {


    return <React.Fragment>
        <ActionSheetModal isOpen={isVisible} onClose={onClose}  >
            <VStack className="w-full px-4 gap-4 bg-background-primary pt-5 pb-8">
                <Box className="mt-4 w-full">
                    <ImportantInfoCard
                        currentState={currentState}
                        completedStages={completedStages}
                        failedStages={failedStages}
                        totalStages={totalStages}
                    />
                </Box>
                <InitPhaseWrapper
                    currentPhase={phase}
                    overallProgress={overallProgress}
                    error={error || undefined}
                    state={['idle', 'paused'].includes(currentState) ? 'in_progress' : currentState as any}
                    currentStep={statusMessage}
                    phaseProgress={phaseProgress}
                    tryAgain={retry} />



                {(currentState === 'error' || currentState === 'paused') && (
                    <Button
                        onPress={retry}
                        variant="solid"
                        className="h-v-10 w-full items-center justify-center rounded-xl bg-primary-c_light data-[active=true]:bg-white"
                    >
                        <ButtonIcon as={RotateCcw} className="text-white" />
                        <ButtonText className="font-h4 font-medium text-white data-[active=true]:text-primary-c_light">
                            Relancer l'initialisation complète
                        </ButtonText>
                    </Button>
                )}
            </VStack>

        </ActionSheetModal>
    </React.Fragment>
}