import {Check, ChevronRight, icons, LucideLoader, X } from "lucide-react-native"
import {Button, ButtonText} from "@/components/ui/button"
import {motify} from "moti"
import { Box } from "@/components/ui/box";
import { Center } from "@/components/ui/center";
import { HStack } from "@/components/ui/hstack";
import { Progress, ProgressFilledTrack } from "@/components/ui/progress";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import {Icon} from "@/components/ui/icon";
import { memo } from "react";


export interface InitPhaseProps {
    title?: string;
    icon?: keyof typeof icons;
    progress?: number;
    currentStep?: string;
    error?: string;
    state?: 'completed' | 'error' | 'in_process' | 'pending';
    tryAgain?: () => void;
}
export const InitPhase = memo<InitPhaseProps>(({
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
})