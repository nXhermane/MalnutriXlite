import { useUI } from '@/src/context';
import {
  BottomSheetBackdrop,
  BottomSheetModal as GHBottomSheetModal,
} from '@gorhom/bottom-sheet';
import React, { memo, useRef } from 'react';
import colors from 'tailwindcss/colors';
import { BottomSheetDragIndicator } from '../ui/bottomsheet';
import { VStack } from '../ui/vstack';
import { SharedValue } from 'react-native-reanimated';

export interface BottomSheetModalProps {
  isVisible: boolean;
  onClose?: () => void;
  children?: React.ReactNode | React.ReactNode[];
  snapPoints?: (string | number)[] | SharedValue<(string | number)[]>;
  customComponentOnHandler?: React.JSX.Element;
}

export const BottomSheetModal: React.NamedExoticComponent<BottomSheetModalProps> =
  memo<BottomSheetModalProps>(
    ({
      onClose,
      isVisible,
      children,
      snapPoints,
      customComponentOnHandler,
    }) => {
      const { colorMode } = useUI();
      const bottomSheetModalRef = useRef<GHBottomSheetModal>(null);

      React.useEffect(() => {
        if (isVisible) {
          bottomSheetModalRef.current?.present();
        } else {
          bottomSheetModalRef.current?.close();
        }
      }, [isVisible]);

      return (
        <React.Fragment>
          <GHBottomSheetModal
            onDismiss={() => onClose && onClose()}
            ref={bottomSheetModalRef}
            snapPoints={snapPoints ?? ['50%']}
            handleIndicatorStyle={{
              backgroundColor:
                colorMode === 'light' ? colors.gray['300'] : colors.gray['500'],
            }}
            handleComponent={props => (
              <BottomSheetDragIndicator
                {...props}
                className="py-2"
                children={customComponentOnHandler}
              />
            )}
            backgroundComponent={props => {
              return (
                <VStack
                  {...props}
                  className="rounded-2xl bg-background-primary"
                />
              );
            }}
            backdropComponent={props => (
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
            {children}
          </GHBottomSheetModal>
        </React.Fragment>
      );
    }
  );
