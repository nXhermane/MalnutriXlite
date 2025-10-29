import { Check, X } from 'lucide-react-native';
import { HStack } from '../ui/hstack';
import { Toast, ToastTitle, ToastDescription, useToast } from '../ui/toast';
import { VStack } from '../ui/vstack';
import { Icon } from '../ui/icon';
import { Pressable } from '../ui/pressable';

export interface SuccessToastProps {
  id: string;
  title?: string;
  desc?: string;
}
export const SuccessToast: React.FC<SuccessToastProps> = ({
  id,
  title,
  desc,
}) => {
  const toast = useToast();
  return (
    <Toast
      nativeID={id}
      style={{
        alignSelf: 'center',
      }}
      className={
        'elevation-sm w-[95%] overflow-hidden rounded-2xl border border-primary-border/5 bg-background-secondary p-4'
      }
    >
      <Pressable
        onPress={() => {
          toast.closeAll();
        }}
        className={'absolute right-3 top-3'}
      >
        <Icon as={X} size={'md'} className={''} />
      </Pressable>
      <HStack className="gap-3">
        <Icon
          as={Check}
          className={
            'h-6 w-6 items-center justify-center rounded-full bg-green-700 text-white dark:bg-green-500'
          }
        />

        <VStack className="w-[90%]">
          {title && (
            <ToastTitle
              className={
                'text-base font-semibold text-green-700 dark:text-green-400'
              }
            >
              {title}
            </ToastTitle>
          )}
          {desc && (
            <ToastDescription
              className={
                'mt-1 text-sm text-typography-primary_light dark:text-gray-300'
              }
            >
              {desc}
            </ToastDescription>
          )}
        </VStack>
      </HStack>
    </Toast>
  );
};
