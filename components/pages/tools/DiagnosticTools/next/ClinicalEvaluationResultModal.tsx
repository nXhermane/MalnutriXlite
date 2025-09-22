import { VStack } from "@/components/ui/vstack";
import { ClinicalEvaluationResultDto } from "@/core/evaluation/application/dtos/next/clinical";
import { useUI } from "@/src/context";
import { BottomSheetModal, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import React, { useRef } from "react";
import { ClinicalEvaluationResult } from "./ClinicalEvaluationResult";
import { BottomSheetDragIndicator } from "@/components/ui/bottomsheet";
import colors from "tailwindcss/colors";
import { Sex } from "@/core/shared";

export interface IClinicalEvaluationResultProps {
    isVisible: boolean 
    results: ClinicalEvaluationResultDto[]
    onClose: () => void;
    context: {sex: Sex,birthday: string};
}
export const ClinicalEvaluationResultModal: React.FC<
  IClinicalEvaluationResultProps
> = ({isVisible,onClose,results}) => {
    const { colorMode } = useUI();
    const bottomSheetModalRef = useRef<BottomSheetModal>(null);
    React.useEffect(() => {
      if (isVisible) {
        bottomSheetModalRef.current?.present();
      } else {
        bottomSheetModalRef.current?.close();
      }
    }, [isVisible]);
  return <React.Fragment>
     <BottomSheetModal
        onDismiss={() => onClose()}
        snapPoints={["60%"]}
        ref={bottomSheetModalRef}
        handleIndicatorStyle={{
          backgroundColor:
            colorMode === "light" ? colors.gray["300"] : colors.gray["500"],
        }}
        handleComponent={props => <BottomSheetDragIndicator {...props} />}
        backgroundComponent={props => {
          return (
            <VStack {...props} className="rounded-2xl bg-background-primary" />
          );
        }}
        enablePanDownToClose={true}
      >

           <BottomSheetScrollView showsVerticalScrollIndicator={false}>
            <ClinicalEvaluationResult data={results} />
           </BottomSheetScrollView>
      </BottomSheetModal>

  </React.Fragment>;
};
