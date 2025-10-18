import { Loading } from "@/components/custom";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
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
import { ClinicalInterpretationResultModal } from "./ClinicalInterpretationResultModal";
import { NextClinicalDtos } from "@/core/evaluation";
import { ClinicalEvaluationResult } from "../ClinicalEvaluationResult";

export interface ClinicalEvaluationResultModalProps {
  data?: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
  isVisible: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}

export const ClinicalEvaluationResultModal: React.NamedExoticComponent<ClinicalEvaluationResultModalProps> =
  memo<ClinicalEvaluationResultModalProps>(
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
                  "Voulez vous sauvegarder les résultats de l'évaluation ? Sinon ils seront perdus.",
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
           <ClinicalEvaluationResult results={data as any} />
            </BottomSheetScrollView>
          </BottomSheetModal>
        </React.Fragment>
      );
    }
  );
