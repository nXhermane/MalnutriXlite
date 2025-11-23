import { BottomSheetModal, Loading } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { NextMedicinesDto } from '@/core/nutrition_care';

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

export interface MedicineDosageResultModalProps {
  data?: NextMedicinesDto.MedicationDosageResultDto & { code: string };
  isVisible: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}
export interface MedicineDosageResultProps {
  data?: NextMedicinesDto.MedicationDosageResultDto & { code: string };
}

export const MedicineDosageResultModal: React.NamedExoticComponent<MedicineDosageResultModalProps> =
  memo<MedicineDosageResultModalProps>(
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
            snapPoints={['50%', '70%', '85%']}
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
              <MedicineDosageResult data={data} />
            </BottomSheetScrollView>
          </BottomSheetModal>
        </React.Fragment>
      );
    }
  );

export const MedicineDosageResult: React.NamedExoticComponent<MedicineDosageResultProps> =
  memo<MedicineDosageResultProps>(({ data }) => {
    const {
      nutritionCareServices: { nextMedicine },
    } = usePediatricApp();
    const {
      data: medicineInfo,
      error,
      onError,
      onLoading,
    } = useAsyncData(async () => {
      const result = await nextMedicine.get({
        code: data?.code as any,
      });
      if ('data' in result) {
        return result.data[0];
      }
      const _errorContent = JSON.parse(result.content)
      throw new Error(_errorContent.slice(_errorContent.lastIndexOf(']:') + 2));
    }, [data, nextMedicine]);
    if (!data || onLoading) {
      return <Loading />;
    }

    return (
      <React.Fragment>
        <VStack className="h-full w-full flex-1 p-4">
          <HStack className="justify-center pb-v-4">
            <Text className="font-h2 text-lg font-medium text-typography-primary">
              {medicineInfo?.name}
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
                  {'value' in data.dailyDosage
                    ? data.dailyDosage.value
                    : `${data.dailyDosage.minValue} - ${data.dailyDosage.maxValue}`}{' '}
                  {data.dailyDosage.unit}
                </Text>
              </HStack>
            </VStack>
            <VStack className="rounded-lg border-[0.5px] border-primary-border/10  p-2">
              <Text className="font-body text-xs font-normal text-typography-primary_light">
                Fréquence d'administration
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className="font-h4 text-base font-medium text-typography-primary">
                  {data.dailyFrequency} fois/jour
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
            <VStack className="w-full flex-1 rounded-lg overflow-hidden border-[0.5px] border-primary-border/10">
              <Table className="w-full flex-1">
                <TableHeader className="">
                  <TableRow className='bg-background-secondary'>
                    <TableHead>
                      <Text className="font-body text-2xs font-normal text-typography-primary_light">
                        Plage de poids
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body text-2xs font-normal text-typography-primary_light">
                        Volume Total
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body text-2xs font-normal text-typography-primary_light">
                        Frequence
                      </Text>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="bg-background-secondary  border-0">
                    <TableData>
                      <Text className="font-h4 text-2xs font-medium text-typography-primary">
                        {data.dosage.weightRange.description}
                      </Text>
                    </TableData>
                    <TableData className="">
                      <Text className="text-center font-h4 text-2xs font-medium text-typography-primary">
                        {'value' in data.dosage.amount
                          ? data.dosage.amount.value
                          : `${data.dosage.amount.minValue}-${data.dosage.amount.maxValue}`}{' '}
                        {data.dosage.amount.unit}
                      </Text>
                    </TableData>
                    <TableData>
                      <Text className="text-center font-h4 text-2xs font-medium text-typography-primary">
                        {data.dosage.frequency} {'fois/jour'}
                      </Text>
                    </TableData>
                  </TableRow>
                </TableBody>
              </Table>
            </VStack>
          </VStack>
          <Divider className="my-3 h-[0.5px] w-full" />
          <VStack className="gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="w-full font-h4 text-xs font-medium uppercase text-blue-500">
                Info sur {medicineInfo?.name}
              </Text>
            </HStack>
            <VStack className="gap-2">
              {medicineInfo?.warnings.length != 0 && (
                <VStack className="gap-2 rounded-lg border-[0.5px] border-primary-border/10 p-2">
                  <HStack className="mb-1 items-center gap-2">
                    <Text className="font-h4 text-sm font-medium text-warning-500">
                      Avertissements
                    </Text>
                  </HStack>
                  {medicineInfo?.warnings.map((item, index) => (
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
              )}
              {medicineInfo?.interactions.length != 0 && (
                <VStack className="gap-2 rounded-lg border-[0.5px] border-primary-border/10 p-2">
                  <HStack className="mb-1 items-center gap-2">
                    <Text className="font-h4 text-sm font-medium text-error-500">
                      Interactions
                    </Text>
                  </HStack>
                  {medicineInfo?.interactions.map((item, index) => (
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
              )}
              {medicineInfo?.notes.length != 0 && (
                <VStack className="gap-2 rounded-lg border-[0.5px] border-primary-border/10 p-2">
                  <HStack className="mb-1 items-center gap-2">
                    <Text className="font-h4 text-sm font-medium text-info-500">
                      Notes importantes
                    </Text>
                  </HStack>
                  {medicineInfo?.notes.map((item, index) => (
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
              )}
            </VStack>
          </VStack>
        </VStack>
      </React.Fragment>
    );
  });
