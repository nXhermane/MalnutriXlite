import { BottomSheetModal, Loading } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import {
  MilkDto,
  NutritionalProductDosageDto,
} from '@/core/nutrition_care/application/dtos/next';
import React, { memo, useState } from 'react';
import { Divider } from '@/components/ui/divider';
import {
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePediatricApp } from '@/adapter';
import { useAsyncData } from '@/src/hooks';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { Alert } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

export interface NutritionalProductDosageResultModalProps {
  data?: NutritionalProductDosageDto;
  isVisible: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}
export interface NutritionalProductDosageResultProps {
  data?: NutritionalProductDosageDto;
}

export const NutritionalProductDosageResultModal: React.NamedExoticComponent<NutritionalProductDosageResultModalProps> =
  memo<NutritionalProductDosageResultModalProps>(
    ({ data, isVisible, onClose, onSave, title }) => {
      const [isSaved, setIsSaved] = useState<boolean>(false);

      return (
        <React.Fragment>
          <BottomSheetModal
          bgClassName='bg-background-secondary'
            isVisible={isVisible}
            onClose={() => {
              if (onSave && !isSaved) {
                Alert.alert(
                  'Attention!',
                  'Voulez vous sauvegarder le résultat du calcul ? Sinon vous les perdrez.',
                  [
                    {
                      text: 'Oui',
                      onPress: async () => {
                        onSave();
                      },
                      isPreferred: true,
                    },
                    {
                      text: 'Non',
                      onPress: () => {
                        onClose();
                      },
                    },
                  ]
                );
              } else onClose();
            }}
            enableDynamicSizing
            customComponentOnHandler={
              onSave && (
                <Button
                  className="absolute -top-4 right-4 rounded-full bg-primary-c_light p-3"
                  onPress={() => {
                    onSave();
                    setIsSaved(true);
                  }}
                >
                  <ButtonIcon as={Save} className="text-white" />
                </Button>
              )
            }
          >
            <BottomSheetScrollView showsVerticalScrollIndicator={false}>
              <NutritionalProductDosageResult data={data} />
            </BottomSheetScrollView>
          </BottomSheetModal>
        </React.Fragment>
      );
    }
  );

export const NutritionalProductDosageResult: React.NamedExoticComponent<NutritionalProductDosageResultProps> =
  memo<NutritionalProductDosageResultProps>(({ data }) => {
    const {
      nutritionCareServices: { nextMilk },
    } = usePediatricApp();
    const {
      data: milkInfo,
      error,
      onError,
      onLoading,
    } = useAsyncData<MilkDto>(async () => {
      const result = await nextMilk.get({
        code: data?.productType,
      });
      if ('data' in result) {
        return result.data[0];
      }
      throw new Error(JSON.parse(result.content));
    }, [nextMilk, data]);
    if (!data || onLoading) {
      return <Loading />;
    }

    const calculatePerMeal = (total: number, frequency: string) => {
      return Math.round(total / parseInt(frequency));
    };

    return (
      <React.Fragment>
        <VStack className="h-full w-full flex-1 p-4">
          <HStack className="justify-center pb-v-4">
            <Text className="font-h2 text-lg font-medium text-typography-primary">
              {milkInfo?.name}
            </Text>
          </HStack>
          <Divider className="mb-3 h-[0.5px] w-full" />
          <VStack className="gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="w-full font-h4 text-xs font-medium uppercase text-blue-500">
                Prescription
              </Text>
            </HStack>
            <VStack className="rounded-lg border-[0.5px] border-primary-border/10  p-2">
              <Text className="font-body text-xs font-normal text-typography-primary_light">
                Quantité calculée
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className="font-h4 text-base font-medium text-typography-primary">
                  {data.calculatedQuantity.maxValue
                    ? `${data.calculatedQuantity.minValue}-${data.calculatedQuantity.maxValue} ${data.calculatedQuantity.unit}`
                    : `Au moins ${data.calculatedQuantity.minValue} ${data.calculatedQuantity.unit}`}
                </Text>
              </HStack>
            </VStack>
            <VStack className="rounded-lg border-[0.5px] border-primary-border/10  p-2">
              <Text className="font-body text-xs font-normal text-typography-primary_light">
                Fréquence d'administration
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className="font-h4 text-base font-medium text-typography-primary">
                  {data.feedingFrequencies.join('-')} fois/jour
                </Text>
              </HStack>
            </VStack>
          </VStack>
          <Divider className="my-3 h-[0.5px] w-full" />
          <VStack className="flex-1 gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="w-full font-h4 text-xs font-medium uppercase text-blue-500">
                Protocole Posologique
              </Text>
            </HStack>
            <VStack className="w-full flex-1 overflow-hidden border-[0.5px] border-primary-border/10 rounded-lg">
              <Table className="w-full flex-1 rounded-lg">
                <TableHeader className="bg-background-secondary">
                  <TableRow className='bg-background-secondary'>
                    <TableHead>
                      <Text className="font-body text-2xs font-normal text-typography-primary_light">
                        Fréquence
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body text-2xs font-normal text-typography-primary_light">
                        Volume Total
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body text-2xs font-normal text-typography-primary_light">
                        Par Prise
                      </Text>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.feedingFrequencies.map(freq => {
                    const total = data.recommendedQuantity.values[freq];
                    const perMeal = calculatePerMeal(total, freq);
                    return (
                      <TableRow key={freq} className="bg-background-secondary border-0">
                        <TableData>
                          <Text className="font-h4 text-2xs font-medium text-typography-primary">
                            {freq} repas/jour
                          </Text>
                        </TableData>
                        <TableData className="">
                          <Text className="text-center font-h4 text-2xs font-medium text-typography-primary">
                            {total} {data.recommendedQuantity.unit}
                          </Text>
                        </TableData>
                        <TableData>
                          <Text className="text-center font-h4 text-2xs font-medium text-typography-primary">
                            {perMeal} {data.recommendedQuantity.unit}
                          </Text>
                        </TableData>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </VStack>
          </VStack>
          <Divider className="my-3 h-[0.5px] w-full" />
          <VStack className="gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="w-full font-h4 text-xs font-medium uppercase text-blue-500">
                Info sur {milkInfo?.name}
              </Text>
            </HStack>
            <VStack className="gap-2 rounded-lg border-[0.5px] border-primary-border/10 p-2">
              {milkInfo?.notes.map((item, index) => (
                <HStack key={index} className="items-center gap-2">
                  <Box className="h-1 w-1 rounded-full bg-primary-c_light" />
                  <Text
                    key={index}
                    className="w-[100%] font-body text-xs font-normal text-typography-primary"
                  >
                    {item}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </VStack>
      </React.Fragment>
    );
  });
