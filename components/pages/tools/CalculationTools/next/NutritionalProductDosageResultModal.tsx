import { Loading } from "@/components/custom";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import {
  MilkDto,
  NutritionalProductDosageDto,
} from "@/core/nutrition_care/application/dtos/next";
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
                />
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
      if ("data" in result) {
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
        <VStack className="flex-1 p-4 h-full w-full">
          <HStack className="pb-v-4 justify-center">
            <Text className="font-h2 text-lg font-medium text-primary-c_light">
              {milkInfo?.name}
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
                  {data.calculatedQuantity.maxValue
                    ? `${data.calculatedQuantity.minValue}-${data.calculatedQuantity.maxValue} ${data.calculatedQuantity.unit}`
                    : `Au moins ${data.calculatedQuantity.minValue} ${data.calculatedQuantity.unit}`}
                </Text>
              </HStack>
            </VStack>
            <VStack className="bg-background-primary p-2 rounded-xl border-[0.6px] border-primary-border/10">
              <Text className="font-body font-normal text-xs text-typography-primary_light">
                Fréquence d'administration
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className="font-h4 font-medium text-typography-primary text-base">
                  {data.feedingFrequencies.join("-")} fois/jour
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
                        Fréquence
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body font-normal text-2xs text-typography-primary_light">
                        Volume Total
                      </Text>
                    </TableHead>
                    <TableHead>
                      <Text className="font-body font-normal text-2xs text-typography-primary_light">
                        Par Prise
                      </Text>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.feedingFrequencies.map((freq) => {
                    const total = data.recommendedQuantity.values[freq];
                    const perMeal = calculatePerMeal(total, freq);
                    return (
                      <TableRow key={freq} className="">
                        <TableData>
                          <Text className="font-h4 font-medium text-2xs text-typography-primary">
                            {freq} repas/jour
                          </Text>
                        </TableData>
                        <TableData className="">
                          <Text className="text-center font-h4 font-medium text-2xs text-typography-primary">
                            {total} {data.recommendedQuantity.unit}
                          </Text>
                        </TableData>
                        <TableData>
                          <Text className="text-center font-h4 font-medium text-2xs text-typography-primary">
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
          <Divider className="my-3 h-[1px] w-full" />
          <VStack className="gap-v-3">
            <HStack className="border-l-2 border-blue-500 px-4">
              <Text className="font-h4 text-xs uppercase w-full text-blue-500 font-medium">
                Info sur {milkInfo?.name}
              </Text>
            </HStack>
            <VStack className="gap-2 p-2 border-[0.5px] border-primary-border/20 rounded-xl">
              {milkInfo?.notes.map((item, index) => (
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
          </VStack>
        </VStack>
      </React.Fragment>
    );
  });
