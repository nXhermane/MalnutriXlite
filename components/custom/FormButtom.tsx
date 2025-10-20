import React, { memo } from 'react';
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '../ui/button';
import { Check, icons, X } from 'lucide-react-native';
import { handleError } from '@/core/shared';

export interface FormButtonProps {
  onSubmit: boolean;
  onError: boolean;
  onSucess: boolean;
  leftIcon?: keyof typeof icons;
  handleSubmit: () => Promise<void>;
  children: string;
}

export const FormButton: React.NamedExoticComponent<FormButtonProps> =
  memo<FormButtonProps>(
    ({ handleSubmit, onError, onSubmit, onSucess, leftIcon, children }) => {
      return (
        <Button
          className={`h-v-10 w-full rounded-xl ${
            onError ? 'bg-red-500' : 'bg-primary-c_light'
          }`}
          onPress={handleSubmit}
          disabled={onSubmit}
        >
          {onSubmit ? (
            <ButtonSpinner
              size={'small'}
              className="data-[active=true]:text-primary-c_light"
            />
          ) : (
            leftIcon && (
              <ButtonIcon as={icons[leftIcon]} className="text-white" />
            )
          )}
          <ButtonText className="font-h4 font-medium text-white data-[active=true]:text-primary-c_light">
            {children}
          </ButtonText>
          {onSucess && <ButtonIcon as={Check} className="text-white" />}
          {onError && <ButtonIcon as={X} className="text-white" />}
        </Button>
      );
    }
  );
