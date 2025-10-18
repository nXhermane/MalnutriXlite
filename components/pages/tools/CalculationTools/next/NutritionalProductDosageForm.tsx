import {
  DynamicFormGenerator,
  DynamicFormZodSchemaType,
  FormHandler,
  FormSchema,
  Loading,
} from "@/components/custom";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import React, { memo, Ref } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

export interface NutritionalProductDosageFormProps {
  schema?: FormSchema;
  zodSchema?: DynamicFormZodSchemaType;
  formRef: Ref<FormHandler<any>>;
  title?: string;
  initialState?: Record<string, { value: any; error?: string }>;
}

export const NutritionalProductDosageForm: React.NamedExoticComponent<NutritionalProductDosageFormProps> =
  memo<NutritionalProductDosageFormProps>(
    ({ formRef, initialState, schema, title, zodSchema }) => {
      return (
        <React.Fragment>
          <VStack className="m-4 gap-4 rounded-xl bg-background-secondary px-3 py-3">
            {title && (
              <HStack className="items-center justify-between">
                <Heading className="font-h4 text-base font-medium text-typography-primary">
                  {title}
                </Heading>
              </HStack>
            )}
            <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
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
        </React.Fragment>
      );
    }
  );
