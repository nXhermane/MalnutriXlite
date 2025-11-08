import React, { memo } from 'react';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  IActionsheetProps,
} from '../ui/actionsheet';
import { VStack } from '../ui/vstack';

export interface ActionSheetModalProps extends IActionsheetProps {
  isVisible?: boolean;
  onClose?: () => void;
}

export const ActionSheetModal = memo<ActionSheetModalProps>(
  ({ isVisible = true, onClose = () => {}, children, ...props }) => {
    return (
      <React.Fragment>
        <Actionsheet isOpen={isVisible} onClose={onClose} {...props}>
          <ActionsheetBackdrop />
          <ActionsheetContent className="w-full flex-grow-1 rounded-2xl bg-background-primary px-0 border-0">
            <ActionsheetDragIndicatorWrapper>
              <ActionsheetDragIndicator className="w-5" />
            </ActionsheetDragIndicatorWrapper>
        {children}
          </ActionsheetContent>
        </Actionsheet>
      </React.Fragment>
    );
  }
);
