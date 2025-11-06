import { BottomSheetModal } from "@/components/custom";
import { VStack } from "@/components/ui/vstack";
import React, { memo } from "react";
interface ChartTooolDataModalProps {
    isVisible: boolean;
    onClose: () => void 
}
export const ChartToolDataModal  = memo<ChartTooolDataModalProps>(({isVisible,onClose}) => {


    return <React.Fragment>
        <BottomSheetModal
         isVisible={isVisible}
         onClose={onClose}
         snapPoints={['80%','95%']}
        >
            <VStack className="">
                
            </VStack>

        </BottomSheetModal>
    </React.Fragment>
})