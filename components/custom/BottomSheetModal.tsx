import { useUI } from '@/src/context';
import {
  BottomSheetBackdrop,
  BottomSheetModal as GHBottomSheetModal,
  BottomSheetModalProps as GHBottomSheetModalProps,
} from '@gorhom/bottom-sheet';
import React, { memo, useEffect, useRef } from 'react';
import colors from 'tailwindcss/colors';
import { BottomSheetDragIndicator } from '../ui/bottomsheet';
import { VStack } from '../ui/vstack';
import { SharedValue } from 'react-native-reanimated';
import { router } from 'expo-router';
import { BackHandler } from 'react-native';

export interface BottomSheetModalProps
  extends Omit<
    GHBottomSheetModalProps,
    | 'children'
    | 'handleIndicatorStyle'
    | 'ref'
    | 'handleComponent'
    | 'backgroundComponent'
    | 'backdropComponent'
  > {
  isVisible: boolean;
  onClose?: () => void;
  children?: React.ReactNode | React.ReactNode[];
  snapPoints?: (string | number)[] | SharedValue<(string | number)[]>;
  customComponentOnHandler?: React.JSX.Element;
  bgClassName?: string 
}

export const BottomSheetModal: React.NamedExoticComponent<BottomSheetModalProps> =
  memo<BottomSheetModalProps>(
    ({
      onClose,
      isVisible,
      children,
      snapPoints,
      customComponentOnHandler,
      enableDynamicSizing = false,
      enableContentPanningGesture = false,
      detached = false,
      bottomInset = 0,
      bgClassName,
      ...props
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
      useEffect(() => {
        const backAction = () => {
          if (isVisible) {
            bottomSheetModalRef.current?.close();
          } else {
            if (router.canGoBack()) {
              router.back();
            }
          }
          return true;
        };

        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          backAction
        );

        return () => backHandler.remove();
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
                  className={`rounded-2xl bg-background-primary ${bgClassName}`}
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
            enableDynamicSizing={enableDynamicSizing}
            enableContentPanningGesture={enableContentPanningGesture}
            detached={detached}
            bottomInset={bottomInset}
            {...props}
          >
            {children}
          </GHBottomSheetModal>
        </React.Fragment>
      );
    }
  );
