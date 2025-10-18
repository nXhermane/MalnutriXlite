import { Loading } from "@/components/custom";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { AppetiteTestResultDto, APPETITE_TEST_RESULT_CODES } from "@/core/nutrition_care";
import { useUI } from "@/src/context";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, { memo, useRef, useState } from "react";
import colors from "tailwindcss/colors";
import { Divider } from "@/components/ui/divider";
import { Button, ButtonIcon } from "@/components/ui/button";
import { Save } from "lucide-react-native";
import { Alert } from "react-native";

export interface AppetiteTestResultModalProps {
  data?: AppetiteTestResultDto;
  isVisible: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}

export interface AppetiteTestResultProps {
  data?: AppetiteTestResultDto;
}

export const AppetiteTestResultModal: React.NamedExoticComponent<AppetiteTestResultModalProps> =
  memo<AppetiteTestResultModalProps>(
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
                  "Voulez vous sauvegarder le résultat du test ? Sinon vous les perdrez.",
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
            enableDynamicSizing={false}
            enableContentPanningGesture={false}
            detached={false}
            bottomInset={0}
          >
            <BottomSheetScrollView showsVerticalScrollIndicator={false}>
              <AppetiteTestResult data={data} />
            </BottomSheetScrollView>
          </BottomSheetModal>
        </React.Fragment>
      );
    }
  );

export const AppetiteTestResult: React.NamedExoticComponent<AppetiteTestResultProps> =
  memo<AppetiteTestResultProps>(({ data }) => {
    if (!data) {
      return <Loading />;
    }

    const getResultText = (result: string) => {
      switch (result) {
        case "Positive":
          return "Bon";
        case "Negative":
          return "Faible";
        default:
          return "Non Valid";
      }
    };

    const getResultColor = (result: string) => {
      switch (result) {
        case "Positive":
          return "text-green-500";
        case "Negative":
          return "text-red-500";
        default:
          return "text-blue-500";
      }
    };

    return (
      <React.Fragment>
        <VStack className="flex-1 p-4 h-full w-full">
          <HStack className="pb-v-4 justify-center">
            <Text className="font-h2 text-lg font-medium text-primary-c_light">
              Résultat du Test d'Appétit
            </Text>
          </HStack>
          <Divider className="mb-3 h-[1px] w-full" />
          <VStack className="gap-v-3">
            <VStack className="bg-background-primary p-4 rounded-xl border-[0.6px] border-primary-border/10">
              <Text className="font-body font-normal text-sm text-typography-primary_light mb-2">
                Résultat du test
              </Text>
              <HStack className="justify-center py-v-1">
                <Text className={`font-h4 font-medium text-base ${getResultColor(data.result)}`}>
                  {getResultText(data.result)}
                </Text>
              </HStack>
            </VStack>
          </VStack>
        </VStack>
      </React.Fragment>
    );
  });