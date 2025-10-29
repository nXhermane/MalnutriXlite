import { SuccessToast } from '@/components/custom/SuccessToast';
import { ErrorToast } from '@/components/custom/ErrorToast';
import { useToast as useGluestackToast } from '@/components/ui/toast';
import React, { createContext, ReactNode, useContext } from 'react';
import { Dimensions } from 'react-native';
import { InfoToast } from '@/components/custom/InfoToast';
import { NetworkErrorToast } from '@/components/custom/NetworkErrorToast';
import { UserCancelledToast } from '@/components/custom/UserCancelledToast';
import { ToastPlacement } from '@gluestack-ui/core/lib/esm/toast/creator/types';

type ToastType = 'Success' | 'Error' | 'Info' | 'NetWork' | 'UserCancelled';
export interface ToastContextType {
  show: (
    type: ToastType,
    title?: string,
    desc?: string,
    placement?: ToastPlacement
  ) => void;
}
export const ToastContext = createContext<ToastContextType>(
  {} as ToastContextType
);

export interface ToastProviderProps {
  children: ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const toast = useGluestackToast();
  const [toastId, setToastId] = React.useState('0');

  const show = (
    type: ToastType,
    title?: string,
    desc?: string,
    placement: ToastPlacement = 'bottom'
  ) => {
    const newId = `toast_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    setToastId(newId);

    console.log(`[ToastContext] Showing ${type} toast with id: ${newId}`);
    if (!toast.isActive(toastId))
      toast.show({
        id: newId,
        placement: placement,
        duration: 8000, // Augmenté pour laisser plus de temps à l'utilisateur
        containerStyle: {
          width: Dimensions.get('screen').width,
          zIndex: 9999, // S'assurer que le toast apparaît au-dessus des autres éléments
        },
        render: ({ id }) => {
          console.log(
            `[ToastContext] Rendering ${type} toast component with id: ${id}`
          );
          switch (type) {
            case 'Success':
              return <SuccessToast id={id} title={title} desc={desc} />;
            case 'Error':
              return <ErrorToast id={id} title={title} desc={desc} />;
            case 'Info':
              return <InfoToast id={id} title={title} desc={desc} />;
            case 'NetWork':
              return <NetworkErrorToast id={id} title={title} desc={desc} />;
            case 'UserCancelled':
              return <UserCancelledToast id={id} title={title} desc={desc} />;
            default: {
              console.warn(
                `[ToastContext] Toast type "${type}" is not supported.`
              );
              return <></>;
            }
          }
        },
      });
  };

  return (
    <ToastContext.Provider value={{ show }}>{children}</ToastContext.Provider>
  );
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}
