import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { GrowthIndicatorValueDto, StandardShape } from "@/core/evaluation";
import React, { memo, useState } from "react";
import { IndicatorInterpretionBadgeUiData } from "@/src/constants/ui";
import { getAnthroCodeFullName, getAnthroCodeLabel } from "@/utils";
import { useGrowthIndicators } from "@/src/hooks";
import { SingleGrowthChartModal } from "@/components/pages/tools/ChartTools/SingleGrowthChartModal";
import { useToast } from "@/src/context";

export interface GrowthIndicatorValueSessionProps {
    data: GrowthIndicatorValueDto[]
}

export const GrowthIndicatorValueSession = memo(({ data }: GrowthIndicatorValueSessionProps) => {
    return (
        <React.Fragment>
            <VStack>
                <HStack className="px-4 py-2 justify-between items-end">
                    <Text className='font-medium font-h4 text-sm text-typography-primary_light'>{"Indicateurs de croissance"}</Text>
                    <Pressable onPress={() => { }}>
                        <Text className='font-medium text-2xs text-primary-c_light'>

                        </Text>
                    </Pressable>
                </HStack>
                {data.length > 0 ? (<HStack className="flex-wrap px-4 gap-2">
                    {data.map(item => <GrowthIndicatorValueSessionItem item={item} key={item.code} />)}
                </HStack>) : <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                    <Text className="text-center font-body text-xs text-typography-primary_light">
                        Aucun indicateur de croissance n'a été calculé.
                    </Text>
                    <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                        Verifier vos données d'entrée
                    </Text>

                </VStack>}
            </VStack>
        </React.Fragment>
    );
});

interface GrowthIndicatorValueSessionItemProps {
    item: GrowthIndicatorValueDto
}
const GrowthIndicatorValueSessionItem = memo(({ item }: GrowthIndicatorValueSessionItemProps) => {
    const { code, interpretation, isValid, unit, valueRange, value, reference } = item;
    const { data, error: isError, onLoading: isLoading } = useGrowthIndicators({ code });
    const uiData = IndicatorInterpretionBadgeUiData[valueRange];
    const anthroLabel = getAnthroCodeFullName(code as any)
    const [currentIndicator, setCurrentIndicator] = useState<GrowthIndicatorValueDto>()
    const [isModalVisible, setIsModalVisible] = useState(false);
    const toast = useToast()
    return <React.Fragment>
        <Pressable onPress={() => {
            if (reference.sourceType === StandardShape.CURVE) {
                setCurrentIndicator(item);
                setIsModalVisible(true);
            } else {
                toast.show("Info", "Courbe non disponible")
            }
        }} className={`px-4 py-4 bg-background-secondary rounded-lg w-[48%] items-center justify-center gap-2 ${isValid ? uiData.color : "bg-slate-500"} `}>
            <Text className={` absolute font-light rotate-45 text-4xl ${isValid ? "opacity-15" : "opacity-5"} text-white`}>
                {reference.standard}
            </Text>
            <Text className="font-medium text-xs text-center text-white uppercase">
                {anthroLabel}
            </Text>
            <HStack className="items-end">
                <Text className="font-medium text-xl text-white">
                    {value > 4 ? `>4` : value < -4 ? `<-4` : value}
                </Text>
                <Text className="font-medium text-2xs text-white">
                    {unit}
                </Text>
            </HStack>
            {data && <Text className="font-medium text-2xs text-white text-center">
                {data[0]?.interpretations?.find((dto) => dto.code === interpretation)?.name}
            </Text>}
        </Pressable>
        {isModalVisible && <SingleGrowthChartModal data={currentIndicator || null} isVisible={isModalVisible} onClose={() => setIsModalVisible(false)} />}
    </React.Fragment>
});
