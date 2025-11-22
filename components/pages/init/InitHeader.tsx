import { VStack } from "@/components/ui/vstack";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { Zap } from "lucide-react-native";
import React, { memo } from "react";

interface InitHeaderProps {
    isInitialized: boolean;
}

export const InitHeader = memo((props: InitHeaderProps) => {
    return (
        <React.Fragment>
            <VStack className={'items-center gap-v-3'}>
                <Box className={`h-v-14 ${props.isInitialized ? '' : 'animate-pulse'}`}>
                    <Icon as={Zap} className={'h-14 w-14 text-yellow-500'} />
                </Box>
                <VStack className="items-center">
                    <Text
                        className={
                            'text-center font-h3 text-xl font-semibold text-typography-primary'
                        }
                    >
                        Initialisation de l'application
                    </Text>
                    <Text
                        className={
                            'text-center font-light text-xs text-typography-primary_light'
                        }
                    >
                        Configuration de votre environnement de travail
                    </Text>
                </VStack>
            </VStack>
        </React.Fragment>
    )
})
