import { Loading } from "@/components/custom";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { NextMedicinesDto } from "@/core/nutrition_care";
import { useUI } from "@/src/context";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, { memo, useRef, useState } from "react";
import colors from "tailwindcss/colors";
import { Divider } from "@/components/ui/divider";
import {
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePediatricApp } from "@/adapter";
import { useAsyncData } from "@/src/hooks";
import { Box } from "@/components/ui/box";
import { Button, ButtonIcon } from "@/components/ui/button";
import { Save } from "lucide-react-native";
import { Alert } from "react-native";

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
      const { colorMode } = useUI();
      const bottomSheetModalRef = useRef<BottomSheetModal>(null);
      const [isSaved, setIsSaved] = useState<boolean>(false);

      React.useEffect(() => {
        if (isVisible) {
          bottomSheetModalRef.current?.present();
        } else {
          bottomSheetModalRef.current?.close();
        }
      }, [isVisible]);

      return (
        <React.Fragment>
          <BottomSheetModal
            onDismiss={() => {
              if (onSave && !isSaved) {
                Alert.alert(
                  "Attention!",
                  "Voulez vous sauvegarder le résultat du calcul ? Sinon vous les perdrez.",
                  [
                    {
                      text: "Oui",
                      onPress: async () => {
                        onSave();
                      },
                      isPreferred: true,
                    },
                    {
                      text: "Non",
                      onPress: () => {
                        onClose();
                      },
                    },
                  ]
                );
              } else onClose();
            }}
            ref={bottomSheetModalRef}
            snapPoints={["50%", "70%", "85%"]}
            handleIndicatorStyle={{
              backgroundColor:
                colorMode === "light" ? colors.gray["300"] : colors.gray["500"],
            }}
            handleComponent={(props) => (
              <BottomSheetDragIndicator {...props}>
                {onSave && (
                  <Button
                    className="absolute right-4 -top-4 rounded-full bg-primary-c_light p-3"
                    onPress={() => {
                      onSave();
                      setIsSaved(true);
                    }}
                  >
                    <ButtonIcon as={Save} className="text-white" />
                  </Button>
                )}
              </BottomSheetDragIndicator>
            )}
            backgroundComponent={(props) => {
              return (
                <VStack
                  {...props}
                  className="rounded-3xl bg-background-secondary"
                ></VStack>
              );
            }}
            backdropComponent={(props) => (
              <BottomSheetBackdrop
                {...props}
                opacity={0.5}
                appearsOnIndex={0}
                disappearsOnIndex={-1}
              />
            )}
            enableDynamicSizing={false}
            enableContentPanningGesture={false}
            detached={false}
            bottomInset={0}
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
      if ("data" in result) {
        return result.data[0];
      }
      throw new Error(JSON.parse(result.content));
    }, [data, nextMedicine]);
    console.log(data);
    if (!data || onLoading) {
      return <Loading />;
    }

    return (
      <React.Fragment>
        <VStack className="flex-1 p-4 h-full w-full">
          <HStack className="pb-v-4 justify-center">
            <Text className="font-h2 text-lg font-medium text-primary-c_light">
              {medicineInfo?.name}
            </Text>
          </HStack>
          <Divider className="mb-3 h-[1px] w-full" />
          <VStack className="gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="font-h4 text-xs uppercase w-full text-blue-500 font-medium">
                Prescription
              </Text>
            </HStack>
            <VStack className="bg-background-primary p-2 rounded-xl border-[0.6px] border-primary-border/10">
              <Text className="font-body font-normal text-xs text-typography-primary_light">
                Quantité calculée
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className="font-h4 font-medium text-typography-primary text-base">
                  {"value" in data.dailyDosage
                    ? data.dailyDosage.value
                    : `${data.dailyDosage.minValue} - ${data.dailyDosage.maxValue}`}{" "}
                  {data.dailyDosage.unit}
                </Text>
              </HStack>
            </VStack>
            <VStack className="bg-background-primary p-2 rounded-xl border-[0.6px] border-primary-border/10">
              <Text className="font-body font-normal text-xs text-typography-primary_light">
                Fréquence d'administration
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className="font-h4 font-medium text-typography-primary text-base">
                  {data.dailyFrequency} fois/jour
                </Text>
              </HStack>
            </VStack>
          </VStack>
          <Divider className="my-3 h-[1px] w-full" />
          <VStack className="gap-v-3 flex-1">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="font-h4 text-xs uppercase w-full text-blue-500 font-medium">
                Protocole Posologique
              </Text>
            </HStack>
            <VStack className="w-full flex-1">
              <Table className="flex-1 w-full">
                <TableHeader className="">
                  <TableRow>
                    <TableHead>
                      <Text className="font-body font-normal text-2xs text-typography-primary_light">
                        Plage de poids
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body font-normal text-2xs text-typography-primary_light">
                        Volume Total
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body font-normal text-2xs text-typography-primary_light">
                        Frequence
                      </Text>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="">
                    <TableData>
                      <Text className="font-h4 font-medium text-2xs text-typography-primary">
                        {data.dosage.weightRange.description}
                      </Text>
                    </TableData>
                    <TableData className="">
                      <Text className="text-center font-h4 font-medium text-2xs text-typography-primary">
                        {"value" in data.dosage.amount
                          ? data.dosage.amount.value
                          : `${data.dosage.amount.minValue}-${data.dosage.amount.maxValue}`}{" "}
                        {data.dosage.amount.unit}
                      </Text>
                    </TableData>
                    <TableData>
                      <Text className="text-center font-h4 font-medium text-2xs text-typography-primary">
                        {data.dosage.frequency} {"fois/jour"}
                      </Text>
                    </TableData>
                  </TableRow>
                </TableBody>
              </Table>
            </VStack>
          </VStack>
          <Divider className="my-3 h-[1px] w-full" />
          <VStack className="gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="font-h4 text-xs uppercase w-full text-blue-500 font-medium">
                Info sur {medicineInfo?.name}
              </Text>
            </HStack>
            <VStack className="gap-2">
              {medicineInfo?.warnings.length != 0 && (
                <VStack className="gap-2 p-2 border-[0.5px] border-primary-border/20 rounded-xl">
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
                        className="font-body text-xs font-normal text-typography-primary w-[100%]"
                      >
                        {item}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              )}
              {medicineInfo?.interactions.length != 0 && (
                <VStack className="gap-2 p-2 border-[0.5px] border-primary-border/20 rounded-xl">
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
                        className="font-body text-xs font-normal text-typography-primary w-[100%]"
                      >
                        {item}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              )}
              {medicineInfo?.notes.length != 0 && (
                <VStack className="gap-2 p-2 border-[0.5px] border-primary-border/20 rounded-xl">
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
                        className="font-body text-xs font-normal text-typography-primary w-[100%]"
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
