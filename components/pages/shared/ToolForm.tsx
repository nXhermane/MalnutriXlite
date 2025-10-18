import {
  DynamicFormGenerator,
  DynamicFormZodSchemaType,
  FormHandler,
  FormSchema,
  Loading,
} from "@/components/custom";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import React, { memo, Ref } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

export interface ToolFormProps {
  schema?: FormSchema;
  zodSchema?: DynamicFormZodSchemaType;
  formRef: Ref<FormHandler<any>>;
  title?: string;
  initialState?: Record<string, { value: any; error?: string }>;
}

export const ToolForm: React.NamedExoticComponent<ToolFormProps> =
  memo<ToolFormProps>(({ formRef, initialState, schema, title, zodSchema }) => {
    return (
      <React.Fragment>
        <VStack className="m-4 rounded-xl bg-background-secondary px-3 py-3">
          {title && (
            <HStack className="items-center justify-between w-full">
              <Text className="font-h4 text-base font-medium text-center w-full text-typography-primary">
                {title}
              </Text>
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
  });
