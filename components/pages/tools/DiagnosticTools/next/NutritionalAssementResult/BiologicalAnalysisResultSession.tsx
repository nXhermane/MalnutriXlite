import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { BiochemicalRangeStatus } from "@/core/constants";
import { BiologicalAnalysisInterpretationDto } from "@/core/evaluation";
import { useBiochemicalReference } from "@/src/hooks";
import React, { memo } from "react";

export interface BiologicalAnalysisResultSessionProps {
    data: BiologicalAnalysisInterpretationDto[]
}

export const BiologicalAnalysisResultSession = memo<BiologicalAnalysisResultSessionProps>(({ data }) => {
    return <React.Fragment>
        <VStack>
            <HStack className="px-4 py-2 justify-between items-end">
                <Text className='font-medium font-h4 text-sm text-typography-primary_light'>{"Analyses biologiques"}</Text>
            </HStack>
            <VStack>
                {data.length > 0 ? (
                    <VStack className="px-4 gap-2">
                        {data.map((item) => <BiologicalAnalysisResultSessionItem item={item} key={item.code} />)}
                    </VStack>
                ) : (
                    <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                        <Text className="text-center font-body text-xs text-typography-primary_light">
                            Aucune analyse biologique n'a été effectuée.
                        </Text>
                       
                    </VStack>
                )}
            </VStack>

        </VStack>
    </React.Fragment>
})


interface BiologicalAnalysisResultSessionItemProps {
    item: BiologicalAnalysisInterpretationDto
}

const BiologicalAnalysisResultSessionItem = memo<BiologicalAnalysisResultSessionItemProps>(({ item }) => {


    const {
        data: biochemicalRef,
        error,
        onLoading,
    } = useBiochemicalReference({ code: item.code });


    return (
        <VStack
            className={`overflow-hidden rounded-lg border-l-2 bg-background-secondary px-3 py-v-2 ${item.status === BiochemicalRangeStatus.NORMAL ? 'border-green-500' : item.status === BiochemicalRangeStatus.UNDER ? 'border-orange-500' : item.status === BiochemicalRangeStatus.OVER ? 'border-red-500' : 'border-primary-border'}`}
        >
            <HStack className="justify-between">
                <Text className="font-h4 text-sm font-medium text-typography-primary">
                    {biochemicalRef[0]?.name}
                </Text>
                <Text
                    className={`rounded-full px-2 py-1 text-center font-body text-xs font-normal uppercase ${item.status === BiochemicalRangeStatus.NORMAL ? 'bg-green-500/5 text-green-500' : item.status === BiochemicalRangeStatus.OVER ? 'bg-red-500/5 text-red-500' : item.status === BiochemicalRangeStatus.UNDER ? 'bg-orange-500/5 text-orange-500' : ''}`}
                >
                    {item.status === BiochemicalRangeStatus.NORMAL
                        ? 'Normal'
                        : item.status === BiochemicalRangeStatus.OVER
                            ? 'Élevé'
                            : item.status === BiochemicalRangeStatus.UNDER
                                ? 'Faible'
                                : ''}
                </Text>
            </HStack>
            <HStack>
                <Text className="font-light text-xs text-typography-primary_light">
                    {item.interpretation.join(' • ')}
                </Text>
            </HStack>
        </VStack>
    );
})