
import { ButtonText, Button, ButtonIcon } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { Box } from '@/components/ui/box';
import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/text';
import {
    Check,
    ChevronRight,
    icons,
    LucideLoader,
    X,
    Zap,
    Pause,
    Play,
    RotateCcw,
    Download,
    Archive,
    Database,
    Settings,
    AlertTriangle,
    Wifi,
    WifiOff,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { VStack } from '@/components/ui/vstack';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { motify } from 'moti';
import { useInitialization } from '@/src/context';
import { ActionSheetModal } from '../custom';

export interface InitAppBottomSheetProps {
    showInitializationSheet: boolean;
    onClose: () => void;
}
export const InitAppBottomSheet: React.FC<InitAppBottomSheetProps> = ({
    showInitializationSheet,
    onClose,
}) => {
    const [showActionsheet, setShowActionsheet] = React.useState(false);

    const handleClose = () => {
        setShowActionsheet(false);
        onClose && onClose();
    };

    const {
        progress: progressData,
        initializationState,
        isInitialized,
        initializeApp,
        retryFailedStages,
        resetInitialization,
        canRetry,
    } = useInitialization();

    // Adapter les données pour l'ancien format
    const overallProgress = Math.round(progressData.overallProgress); // Progression globale
    const phaseProgress = Math.round(progressData.phaseProgress); // Progression de la phase actuelle
    const statusMessage = progressData.statusMessage;
    const phase = progressData.phase;
    const currentState = progressData.state;
    const state =
        progressData.state === 'idle' || progressData.state === 'paused'
            ? 'in_process'
            : (progressData.state as 'completed' | 'error' | 'in_process');
    const error = progressData.error || null;

    useEffect(() => {
        if (isInitialized) {
            handleClose();
        } else if (showInitializationSheet && currentState === 'idle') {
            initializeApp();
        }
    }, [isInitialized, showInitializationSheet, currentState]);

    useEffect(() => {
        setShowActionsheet(showInitializationSheet);
    }, [showInitializationSheet]);

    // Gestionnaire pour relancer en cas d'erreur
    const handleRetry = async () => {
        try {
            await resetInitialization();
            // Relancer automatiquement après reset
            setTimeout(() => initializeApp(), 500);
        } catch (error) {
            console.error('Retry failed:', error);
        }
    };
    return (
        <ActionSheetModal isOpen={showActionsheet} onClose={handleClose}>
            <VStack className={'w-full gap-v-5 py-v-9 px-4'}>
                <VStack className={'items-center gap-v-3'}>
                    <Box className={`h-v-14 ${isInitialized ? '' : 'animate-pulse'}`}>
                        <Icon as={Zap} className={'h-14 w-14 text-yellow-500'} />
                    </Box>
                    <VStack className="items-center">
                        <Heading
                            className={
                                'text-center font-h3 text-xl font-semibold text-typography-primary'
                            }
                        >
                            Initialisation en cours
                        </Heading>
                        <Text
                            className={
                                'text-center font-light text-xs text-typography-primary_light'
                            }
                        >
                            Configuration de votre environnement de travail
                        </Text>
                    </VStack>
                    <InitPhaseWrapper
                        currentStep={statusMessage}
                        currentPhase={phase as string}
                        phaseProgress={phaseProgress}
                        overallProgress={overallProgress}
                        error={error === null ? undefined : error}
                        state={state}
                        tryAgain={handleRetry}
                    />

                    {/* Boutons de contrôle avancés */}
                    <VStack className="w-full gap-2">
                        {/* Bouton retry pour étapes échouées */}
                        {canRetry() && initializationState.failedStages.length > 0 && (
                            <Button
                                onPress={async () => {
                                    try {
                                        await retryFailedStages();
                                    } catch (error) {
                                        console.error('Retry failed stages error:', error);
                                    }
                                }}
                                variant="solid"
                                className="h-v-10 w-full items-center justify-center rounded-xl bg-orange-500"
                            >
                                <ButtonIcon as={RotateCcw} className="text-white" />
                                <ButtonText className="font-h4 font-medium text-white">
                                    Relancer les étapes échouées (
                                    {initializationState.failedStages.length})
                                </ButtonText>
                            </Button>
                        )}

                        {/* Bouton de retry complet en cas d'erreur globale */}
                        {(currentState === 'error' || currentState === 'paused') && (
                            <Button
                                onPress={handleRetry}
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

                    {/* Card d'information importante */}
                    <Box className="mt-4 w-full">
                        <ImportantInfoCard
                            currentState={currentState}
                            completedStages={initializationState.completedStages.length}
                            failedStages={initializationState.failedStages.length}
                            totalStages={22}
                        />
                    </Box>
                </VStack>
            </VStack>

        </ActionSheetModal>
    );
};

export interface InitPhaseProps {
    title?: string;
    icon?: keyof typeof icons;
    progress?: number;
    currentStep?: string;
    error?: string;
    state?: 'completed' | 'error' | 'in_process' | 'pending';
    tryAgain?: () => void;
}
const InitPhase: React.FC<InitPhaseProps> = ({
    title,
    icon = 'Download',
    progress,
    currentStep,
    tryAgain = () => { },
    state = 'completed',
    error,
}) => {
    const AnimatedBtn = motify(Button)();
    const LucideIcon = icons[icon];
    return (
        <Box
            className={'w-full gap-v-2 rounded-xl bg-background-primary px-3 py-v-2'}
        >
            <HStack className={'items-center gap-2'}>
                <Icon as={LucideIcon} className={'h-5 w-5 text-typography-primary'} />
                <VStack>
                    <Text className={'font-h4 text-sm text-typography-primary'}>
                        {title}
                    </Text>
                    <Text
                        className={`font-h4 text-xs italic ${state === 'error'
                            ? 'text-error-500'
                            : state === 'completed'
                                ? 'text-success-500'
                                : 'text-secondary-c'
                            }`}
                    >
                        {progress} %
                    </Text>
                </VStack>
            </HStack>
            <Center>
                <Progress
                    orientation="horizontal"
                    size={'sm'}
                    value={progress ? progress : 0}
                    className={'bg-background-secondary'}
                >
                    <ProgressFilledTrack
                        className={`${state === 'error'
                            ? 'bg-error-500'
                            : state === 'completed'
                                ? 'bg-success-500'
                                : 'bg-secondary-c'
                            }`}
                    />
                </Progress>
            </Center>

            <HStack className={'w-full items-center gap-1'}>
                <Icon as={ChevronRight} className={'h-4 w-4 text-secondary-c'} />
                <Text
                    className={
                        'max-w-[80%] font-light text-xs text-typography-primary_light'
                    }
                >
                    {currentStep}
                </Text>
                {state === 'error' ? (
                    <Icon as={X} className={'h-4 w-4 text-error-500'} />
                ) : state === 'completed' ? (
                    <Icon as={Check} className={'h-4 w-4 text-success-500'} />
                ) : state === 'pending' ? (
                    <Icon as={ChevronRight} className={'h-4 w-4 text-secondary-c'} />
                ) : (
                    <Box className="animate-spin">
                        <Icon as={LucideLoader} className={'h-4 w-4 text-yellow-500'} />
                    </Box>
                )}
            </HStack>
            {state === 'error' && (
                <HStack
                    className={
                        'w-full items-center justify-center rounded-lg border-[0.5px] border-error-500 bg-background-secondary px-1 py-1'
                    }
                >
                    <Text className={'w-full font-light_italic text-xs text-error-500'}>
                        {error}
                    </Text>

                    <AnimatedBtn
                        from={{
                            scale: 1,
                            opacity: 0.5,
                        }}
                        animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.5, 1, 0.5],
                        }}
                        transition={{
                            type: 'spring',
                            loop: true,
                        }}
                        className={
                            'absolute h-v-5 rounded-lg bg-error-500/80 py-0 opacity-80'
                        }
                        onPress={tryAgain}
                    >
                        <ButtonText className={'text-xs text-typography-primary'}>
                            Ressayer
                        </ButtonText>
                    </AnimatedBtn>
                </HStack>
            )}
        </Box>
    );
};

interface InitPhaseWrapperProps {
    currentPhase: string;
    phaseProgress: number;
    overallProgress: number;
    error?: string;
    currentStep: string;
    state: 'completed' | 'in_process' | 'error';
    tryAgain?: () => void;
}

const InitPhaseWrapper: React.FC<InitPhaseWrapperProps> = ({
    currentPhase,
    currentStep,
    error,
    phaseProgress,
    state,
    tryAgain,
}) => {
    // Définition fixe des phases d'initialisation
    const phases = [
        {
            key: 'downloading',
            title: 'Téléchargement',
            icon: 'Download' as keyof typeof icons,
        },
        {
            key: 'extracting',
            title: 'Extraction',
            icon: 'Archive' as keyof typeof icons,
        },
        {
            key: 'processing',
            title: 'Traitement',
            icon: 'Database' as keyof typeof icons,
        },
        {
            key: 'building',
            title: 'Finalisation',
            icon: 'Settings' as keyof typeof icons,
        },
    ];

    // Déterminer quelle phase est active
    const getPhaseState = (phaseKey: string) => {
        const phaseOrder = ['downloading', 'extracting', 'processing', 'building'];
        const currentIndex = phaseOrder.indexOf(currentPhase);
        const phaseIndex = phaseOrder.indexOf(phaseKey);

        if (phaseIndex < currentIndex) return 'completed';
        if (phaseIndex === currentIndex) return state;
        return 'pending'; // phases futures - pas d'animation
    };

    const getPhaseProgress = (phaseKey: string) => {
        const phaseOrder = ['downloading', 'extracting', 'processing', 'building'];
        const currentIndex = phaseOrder.indexOf(currentPhase);
        const phaseIndex = phaseOrder.indexOf(phaseKey);

        if (phaseIndex < currentIndex) return 100; // phases passées = 100%
        if (phaseIndex === currentIndex) return phaseProgress; // phase actuelle = progression actuelle
        return 0; // phases futures = 0%
    };

    const getPhaseStep = (phaseKey: string) => {
        if (phaseKey === currentPhase) return currentStep;
        const phaseOrder = ['downloading', 'extracting', 'processing', 'building'];
        const currentIndex = phaseOrder.indexOf(currentPhase);
        const phaseIndex = phaseOrder.indexOf(phaseKey);

        if (phaseIndex < currentIndex) return 'Phase terminée';
        if (phaseIndex === currentIndex) return currentStep;
        return 'En attente'; // phases futures
    };

    const handleReTry = () => {
        tryAgain && tryAgain();
    };

    return (
        <Box className="w-full gap-v-3">
            {phases.map((phase) => (
                <InitPhase
                    key={phase.key}
                    title={phase.title}
                    currentStep={getPhaseStep(phase.key)}
                    error={phase.key === currentPhase ? error : undefined}
                    icon={phase.icon}
                    progress={getPhaseProgress(phase.key)}
                    state={
                        getPhaseState(phase.key) as
                        | 'completed'
                        | 'error'
                        | 'in_process'
                        | 'pending'
                    }
                    tryAgain={phase.key === currentPhase ? handleReTry : undefined}
                />
            ))}
        </Box>
    );
};

// Composant pour afficher les informations importantes
interface ImportantInfoCardProps {
    currentState: string;
    completedStages: number;
    failedStages: number;
    totalStages: number;
}

const ImportantInfoCard: React.FC<ImportantInfoCardProps> = ({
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
        return `Progression: ${completedStages}/${totalStages} étapes terminées.`;
    };

    const getIcon = () => {
        if (currentState === 'error' || failedStages > 0) {
            return AlertTriangle;
        }
        if (currentState === 'in_process') {
            return Wifi;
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
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    };

    const getTextColor = () => {
        if (currentState === 'error' || failedStages > 0) {
            return 'text-orange-700 dark:text-orange-300';
        }
        if (currentState === 'in_process') {
            return 'text-blue-700 dark:text-blue-300';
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
};