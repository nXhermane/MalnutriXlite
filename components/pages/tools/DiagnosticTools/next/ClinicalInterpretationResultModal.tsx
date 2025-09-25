import { VStack } from "@/components/ui/vstack";
import { useUI } from "@/src/context";
import { BottomSheetModal, BottomSheetModalProvider, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import React, { useRef } from "react";
import { ClinicalEvaluationResult } from "../ClinicalEvaluationResult";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import colors from "tailwindcss/colors";
import { Sex } from "@/core/shared";
import { NextClinicalDtos } from "@/core/evaluation";

export interface IClinicalInterpretationResultProps {
  isVisible: boolean;
  results: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
  onClose: () => void;
}
export const ClinicalInterpretationResultModal: React.FC<
  IClinicalInterpretationResultProps
> = ({ isVisible, onClose, results }) => {
  const { colorMode } = useUI();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  React.useEffect(() => {
    if (isVisible) {
      bottomSheetModalRef.current?.present();
    } else {
      bottomSheetModalRef.current?.close();
    }
  }, [isVisible]);
  return (
    <React.Fragment>
        <BottomSheetModalProvider>

        
      <BottomSheetModal
        onDismiss={() => onClose()}
        snapPoints={["60%"]}
        ref={bottomSheetModalRef}
        handleIndicatorStyle={{
          backgroundColor:
            colorMode === "light" ? colors.gray["300"] : colors.gray["500"],
        }}
        handleComponent={(props) => <BottomSheetDragIndicator {...props} />}
        backgroundComponent={(props) => {
          return (
            <VStack {...props} className="rounded-2xl bg-background-primary" />
          );
        }}
        enablePanDownToClose={true}
      >
        <BottomSheetScrollView showsVerticalScrollIndicator={false}>
          <ClinicalEvaluationResult
            results={results.map((result) => ({
              clinicalSign: result.signCode,
              recommendedTests: result.recommendedTests,
              suspectedNutrients: result.suspectedNutrients,
            }))}
          />
        </BottomSheetScrollView>
      </BottomSheetModal>
      </BottomSheetModalProvider>
    </React.Fragment>
  );
};
