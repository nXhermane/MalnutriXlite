import { FadeInCardY } from "@/components/custom/motion";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import { VStack } from "@/components/ui/vstack";
import { GrowthIndicatorValueDto } from "@/core/evaluation";
import { useUI } from "@/src/context";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, { useState, useRef } from "react";
import colors from "tailwindcss/colors";
import { AnthropometricCalculatorResult } from "./AnthropometricCalculatorResult";
import { Button, ButtonIcon } from "@/components/ui/button";
import { Save } from "lucide-react-native";
import { Alert } from "react-native";

interface AnthropometricCalculatorResultModalProps {
  title?: string;
  isVisible: boolean;
  results: GrowthIndicatorValueDto[] | null;
  onClose: () => void;
  onSave?: () => void;
}

export const AnthropometricCalculatorResultModal: React.FC<
  AnthropometricCalculatorResultModalProps
> = ({ isVisible, results, onClose, onSave, title }) => {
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
    <BottomSheetModalProvider>
      <BottomSheetModal
        onDismiss={() => {
          if (onSave && !isSaved) {
            Alert.alert(
              "Attention!",
              "Voulez vous sauvegarder le resultat du calcul ? Sinon vous les perdrez.",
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
        snapPoints={["50%", "70%", "85%"]}
        ref={bottomSheetModalRef}
        handleIndicatorStyle={{
          backgroundColor:
            colorMode === "light" ? colors.gray["300"] : colors.gray["500"],
        }}
        handleComponent={(props) => <BottomSheetDragIndicator {...props} />}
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
          {results && (
            <FadeInCardY delayNumber={3}>
              <AnthropometricCalculatorResult title={title} results={results} />
            </FadeInCardY>
          )}
        </BottomSheetScrollView>

        {onSave && (
          <Button
            className="absolute right-4 top-3 rounded-full bg-primary-c_light p-3"
            onPress={() => {
              onSave();
              setIsSaved(true);
            }}
          >
            <ButtonIcon as={Save} className="text-white" />
          </Button>
        )}
      </BottomSheetModal>
    </BottomSheetModalProvider>
  );
};
