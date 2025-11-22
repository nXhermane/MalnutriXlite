import { VStack } from "@/components/ui/vstack";
import { useInitialization } from "@/src/context";
import { InitHeader } from "./InitHeader";
import { InitChooseDataSource } from "./InitChooseDataSource";
import { useEffect, useState } from "react";
import { ImportantInfoCard } from "./InfoCard";
import { HStack } from "@/components/ui/hstack";
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { InitStatusSheet } from "./InitStatusSheet";
import { Check } from "lucide-react-native";
import { router } from "expo-router";

export const InitComponent = () => {
    const [dataSourceUrl, setDataSourceUrl] = useState<string>('')
    const [showStatusModal, setShowStatusModal] = useState<boolean>(false)
    const {
        progress: progressData,
        initializationState,
        isInitialized,
        initializeApp,
    } = useInitialization();


    if (progressData.state === 'completed') {
        setTimeout(() => {
            router.navigate('/tools')
        }, 2000)
    }
    return <>
        <KeyboardAwareScrollView >
            <VStack className="w-full h-full gap-v-5 p-safe justify-center px-4 ">
                <VStack className="w-full flex-1 gap-4  h-full mt-44">
                    <InitHeader isInitialized={isInitialized} />
                    <InitChooseDataSource dataSource={dataSourceUrl} onDataSourceChange={setDataSourceUrl} />
                    <HStack className="w-full px-4">
                        <ImportantInfoCard
                            currentState={'start'}
                            completedStages={initializationState.completedStages.length}
                            failedStages={initializationState.failedStages.length}
                            totalStages={14}
                        />
                    </HStack>
                </VStack>
            </VStack></KeyboardAwareScrollView>

        <VStack className="w-full px-4 pb-16">
            <Button
                disabled={dataSourceUrl.length === 0 || progressData.state === 'in_process'}
                onPress={async () => {
                    initializeApp(dataSourceUrl)
                    setShowStatusModal(true)
                }}
                variant="solid"
                className={`h-v-10 w-full items-center justify-center rounded-xl bg-primary-c_light ${progressData.state === 'error' && 'bg-red-500'}`}
            >
                {
                    progressData.state === 'in_process' ? <ButtonSpinner className="text-white" /> : progressData.state === 'completed' ? <HStack>
                        <ButtonIcon as={Check} className="text-white" />
                    </HStack> : <ButtonText className="font-h4 font-medium text-white">
                        Démarrer l'initialisation
                    </ButtonText>
                }

            </Button>
        </VStack>
        <InitStatusSheet
            isVisible={showStatusModal && progressData.state != 'completed'}
            completedStages={initializationState.completedStages.length}
            currentState={progressData.state}
            error={progressData.error || null}
            failedStages={initializationState.failedStages.length}
            onClose={() => setShowStatusModal(false)}
            overallProgress={Math.round(progressData.overallProgress)}
            phaseProgress={Math.round(progressData.phaseProgress)}
            statusMessage={progressData.statusMessage}
            phase={progressData.phase}
            totalStages={14}
            retry={() => {
                initializeApp(dataSourceUrl)
            }}
        />
    </>

};
