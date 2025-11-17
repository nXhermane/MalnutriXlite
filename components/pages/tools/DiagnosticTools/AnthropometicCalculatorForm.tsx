import React, { Ref } from 'react';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Heading } from '@/components/ui/heading';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  DynamicFormGenerator,
  DynamicFormZodSchemaType,
  FormHandler,
  FormSchema,
} from '@/components/custom/DynamicFormGenerator';
import { Loading } from '@/components/custom/Loading';

export interface AnthropometricCalculatorFormProps {
  schema?: FormSchema;
  zodSchema?: DynamicFormZodSchemaType;
  formRef: Ref<FormHandler<any>>;
  title?: string;
  initialState?: Record<string, { value: any; error?: string }>;
}

const AnthropometricCalcualtorFormComponent: React.FC<
  AnthropometricCalculatorFormProps
> = ({ formRef, schema, title, zodSchema, initialState }) => {
  return (
    <VStack className=" gap-4 rounded-xl">
      <KeyboardAwareScrollView showsVerticalScrollIndicator={false} contentContainerClassName='px-4'>
        {!schema ? (
          <Loading />
        ) : (
          <DynamicFormGenerator
            schema={schema}
            zodSchema={zodSchema}
            ref={formRef}
            className="p-0 px-0"
            initialState={initialState}
          />
        )}
      </KeyboardAwareScrollView>
    </VStack>
  );
};

export const AnthropometricCalcualtorForm = React.memo(
  AnthropometricCalcualtorFormComponent
);
