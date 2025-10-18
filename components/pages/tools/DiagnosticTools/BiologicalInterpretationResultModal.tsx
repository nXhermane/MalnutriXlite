import { FadeInCardY } from "@/components/custom/motion";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import { VStack } from "@/components/ui/vstack";
import { BiologicalAnalysisInterpretationDto } from "@/core/evaluation";
import { useUI } from "@/src/context";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, { useRef, useState } from "react";
import colors from "tailwindcss/colors";
import { BiologicalInterpretationResults } from "./BiologicalInterpretationResults";
import { Button, ButtonIcon } from "@/components/ui/button";
import { Save } from "lucide-react-native";
import { Alert } from "react-native";
import { BiologicalInterpretationSavingLabelModal } from "./next/BiologicalInterpretationSavedLabelModal";
import { useDispatch } from "react-redux";
import { addBiologicalInterpretationResult } from "@/src/store/biologicalInterpretationResultStore";

export interface BiologicalInterpretationResultModalProps {
  title?: string;
  isVisible: boolean;
  results: BiologicalAnalysisInterpretationDto[];
  onClose: () => void;
  onSave?: (label: string) => void;
}

export const BiologicalInterpretationResultModal: React.FC<
  BiologicalInterpretationResultModalProps
> = ({ isVisible, onClose, results, title, onSave }) => {
  const { colorMode } = useUI();
  const bottomSheetModalRef = React.useRef<BottomSheetModal>(null);
  const dispatch = useDispatch();
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);

  React.useEffect(() => {
    if (isVisible) {
      bottomSheetModalRef.current?.present();
    } else {
      bottomSheetModalRef.current?.close();
    }
  }, [isVisible]);

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const handleSaveConfirm = (labelData: { label: string } | null) => {
    setShowSaveModal(false);
    if (labelData && onSave) {
      onSave(labelData.label);
      setIsSaved(true);
    }
  };

  return (
    <React.Fragment>
      <BottomSheetModal
        onDismiss={() => {
          if (onSave && !isSaved) {
            Alert.alert(
              "Attention!",
              "Voulez vous sauvegarder le résultat de l'interprétation ? Sinon vous les perdrez.",
              [
                {
                  text: "Oui",
                  onPress: handleSave,
                  isPreferred: true,
                },
                {
                  text: "Non",
                  onPress: () => onClose(),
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
        handleComponent={(props) => (
          <BottomSheetDragIndicator {...props}>
            {onSave && (
              <Button
                className="absolute right-4 -top-4 rounded-full bg-primary-c_light p-3"
                onPress={handleSave}
              >
                <ButtonIcon as={Save} className="text-white" />
              </Button>
            )}
          </BottomSheetDragIndicator>
        )}
        enablePanDownToClose={true}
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
              <BiologicalInterpretationResults results={results} />
            </FadeInCardY>
          )}
        </BottomSheetScrollView>
      </BottomSheetModal>
      <BiologicalInterpretationSavingLabelModal
        isOpen={showSaveModal}
        onClose={handleSaveConfirm}
      />
    </React.Fragment>
  );
};
