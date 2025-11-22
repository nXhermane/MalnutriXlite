import { icons } from "lucide-react-native";
import React, { memo } from "react";
import { Box } from "@/components/ui/box"
import { InitPhase } from "./InitPhase";

interface InitPhaseWrapperProps {
    currentPhase: string;
    phaseProgress: number;
    overallProgress: number;
    error?: string;
    currentStep: string;
    state: 'completed' | 'in_process' | 'error';
    tryAgain?: () => void;
}

export const InitPhaseWrapper = memo<InitPhaseWrapperProps>(({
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
})


