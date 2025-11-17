import { usePediatricApp } from "@/adapter";
import { Accordion, AccordionContent, AccordionHeader, AccordionIcon, AccordionItem, AccordionTitleText, AccordionTrigger } from "@/components/ui/accordion";
import { Box } from "@/components/ui/box";
import { Center } from "@/components/ui/center";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { NextClinicalDtos } from "@/core/evaluation";
import { useAsyncData } from "@/src/hooks";

import { ChevronDown, ChevronUp, TestTube2, TriangleAlert } from "lucide-react-native";
import React, { memo } from "react";

export interface ClinicalAnalysisResultSessionProps {
    data:  NextClinicalDtos.ClinicalNutritionalAnalysisDto[]
}

export const ClinicalAnalysisResultSession = memo(({ data }: ClinicalAnalysisResultSessionProps) => {

    return <React.Fragment>
        <VStack>
            <HStack className="px-4 py-2 justify-between items-end">
                <Text className='font-medium font-h4 text-sm text-typography-primary_light'>{"Analyse clinique"}</Text>
            </HStack>
            <VStack>
                {data.length > 0 ? (
                    <Accordion className="gap-3 bg-transparent">
                        {data.map((item) => <ClinicalAnalysisResultSessionItem item={item} key={item.signCode} />)}
                    </Accordion>
                ) : (
                    <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                        <Text className="text-center font-body text-xs text-typography-primary_light">
                            Aucun signe clinique detecté lors de l'analyse.
                        </Text>
                        <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                           Verifier vos données d'entrée
                        </Text>
                    </VStack>
                )}
            </VStack>

        </VStack>
    </React.Fragment>
})

interface ClinicalAnalysisResultSessionItemProps {
    item:  NextClinicalDtos.ClinicalNutritionalAnalysisDto
}
const ClinicalAnalysisResultSessionItem = memo(({ item }: ClinicalAnalysisResultSessionItemProps) => {
    const {evaluationServices: {nextClinicalRefs}} = usePediatricApp()
    const { data, error, onLoading } = useAsyncData(
        async () => {
           const results = await nextClinicalRefs.get({code: item.signCode})
           if('data' in results ) {
            return results.data[0]
           }
           throw new Error(JSON.stringify(results.content));
        },[nextClinicalRefs,item.signCode]
    );

    return <React.Fragment>
        <AccordionItem
            value={item.signCode}
            className={`mx-4 overflow-hidden rounded-lg border-[1px] border-primary-border/5 bg-background-secondary ${item.suspectedNutrients.length > 0 || item.recommendedTests.length > 0 ? 'bg-yellow-500/10 border-[0.5px] border-yellow-500' : ''}`}
        >
            <AccordionHeader className="">
                <AccordionTrigger>
                    {({ isExpanded }: any) => {
                        return (
                            <HStack className="gap-2">
                                <Center className="w-10 h-10 bg-background-primary/50 rounded-md">
                                    <Box className={`w-4 h-4 ${item.suspectedNutrients.length > 0 ? 'bg-yellow-500' : 'bg-gray-500'}  rounded-full`} />
                                </Center>
                                <VStack className="w-full gap-1 justify-center">
                                    <HStack>
                                        <AccordionTitleText
                                            className={`font-h4 text-sm font-medium text-typography-primary`}
                                        >
                                            {data?.name}
                                        </AccordionTitleText>
                                        {item.suspectedNutrients.length != 0 &&
                                            (isExpanded ? (
                                                <AccordionIcon as={ChevronUp} />
                                            ) : (
                                                <AccordionIcon as={ChevronDown} />
                                            ))}
                                    </HStack>

                                    {item.suspectedNutrients.length != 0 && (
                                        <HStack>
                                            <Text className="font-body text-xs font-normal text-typography-primary_light">
                                                {item.suspectedNutrients.length} Suspicion{item.suspectedNutrients.length > 1 ? 's' : ''} •{' '}
                                                {item.recommendedTests.length} Test{item.recommendedTests.length > 1 ? 's' : ''}
                                            </Text>
                                        </HStack>
                                    )}
                                </VStack>
                            </HStack>
                        );
                    }}
                </AccordionTrigger>
            </AccordionHeader>
            {(item.suspectedNutrients.length != 0 ||
                item.recommendedTests.length != 0) && (
                    <AccordionContent className="bg-background-primary">
                        <VStack className="w-full px-1">
                            <HStack className="w-full py-2 gap-1 items-center">
                                <Icon as={TriangleAlert} className="h-3 w-3 text-typography-primary_light" />
                                <Text className="font-body text-xs font-normal uppercase text-typography-primary_light">
                                    Carences ou Excès suspectés
                                </Text>
                            </HStack>
                            <HStack className="gap-1">
                                {item.suspectedNutrients.map(nutrient => (
                                    <HStack
                                        key={nutrient.nutrient}
                                        className={`justify-between gap-1 rounded-xl bg-background-secondary  px-2 py-1 ${nutrient.effect === 'excess' ? 'bg-rose-50 border-[0.5px] border-rose-500' : 'bg-red-50 border-[0.5px] border-red-500'}`}
                                    >
                                        <Text className={`font-medium text-md font-h4 text-typography-primary ${nutrient.effect === 'excess' ? 'text-rose-500' : 'text-red-500'}`}>
                                            • {nutrient.nutrient}
                                        </Text>
                                    </HStack>
                                ))}
                            </HStack>
                        </VStack>
                        <VStack className="w-full px-1">
                            <HStack className="w-full py-2 gap-1 items-center">
                                <Icon as={TestTube2} className="h-3 w-3 text-typography-primary_light" />
                                <Text className="font-body text-xs font-normal uppercase text-typography-primary_light">
                                    Tests Recommandés
                                </Text>
                            </HStack>
                            <VStack className="gap-1">
                                {item.recommendedTests.map(test => (
                                    <VStack
                                        key={test.testName}
                                        className="gap-1 rounded-sm bg-background-secondary px-2 py-2 border-l-2 border-l-rose-500"
                                    >
                                        <Text className="font-h4 text-md font-normal text-typography-primary">
                                            {test.testName}
                                        </Text>
                                        <Text className="font-body text-2xs font-normal text-typography-primary_light">
                                            {test.reason}
                                        </Text>
                                    </VStack>
                                ))}
                            </VStack>
                        </VStack>

                    </AccordionContent>
                )}
        </AccordionItem>
    </React.Fragment>
})