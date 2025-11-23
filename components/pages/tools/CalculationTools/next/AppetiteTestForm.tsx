import React, { memo } from 'react';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import {
  Radio,
  RadioGroup,
  RadioIcon,
  RadioIndicator,
  RadioLabel,
} from '@/components/ui/radio';
import {
  Circle,
  Package,
  FileText,
} from 'lucide-react-native';
import { APPETITE_TEST_PRODUCT_TAKEN_FRACTION } from '@/src/constants/ui';
import { FormField } from '@/components/custom/FormField';
import { EvaluateAppetiteRequest } from '@/core/evaluation';

interface AppetiteTestFormProps {
  data: EvaluateAppetiteRequest;
  onChange: (data: EvaluateAppetiteRequest) => void;
}

export const AppetiteTestForm: React.NamedExoticComponent<AppetiteTestFormProps> =
  memo(({ data, onChange }) => {
    const updateData = (updates: Partial<EvaluateAppetiteRequest>) => {
      onChange({ ...data, ...updates });
    };

    return (
      <VStack className="gap-6">
        {/* Product Type Selection */}
        <VStack className="gap-3">
          <Text className="font-h4 text-base font-medium text-typography-primary">
            Type de produit distribué
          </Text>
          <RadioGroup
            value={data.givenProductType}
            onChange={value => updateData({ givenProductType: value })}
          >
            <VStack className="gap-2">
              <Radio
                value="in_pot"
                className={`rounded-xl border p-4 ${data.givenProductType === 'in_pot'
                  ? 'border-primary-c_light bg-primary-c_light/5'
                  : 'border-primary-border/10 bg-background-secondary'
                  }`}
              >
                <HStack className="items-center">
                  <Box className="mr-3 rounded-full bg-primary-c_light/10 p-2">
                    <Package size={20} color="#3B82F6" />
                  </Box>
                  <VStack className="flex-1">
                    <RadioLabel className="font-body text-sm font-medium text-typography-primary">
                      En pot
                    </RadioLabel>
                    <Text className="mt-0.5 font-body text-xs text-typography-primary_light">
                      Quantité fixe en grammes
                    </Text>
                  </VStack>
                  <RadioIndicator className="h-5 w-5 rounded-full border border-primary-c_light">
                    <RadioIcon
                      as={Circle}
                      className="fill-primary-c_light text-primary-c_light"
                    />
                  </RadioIndicator>
                </HStack>
              </Radio>

              <Radio
                value="in_sachet"
                className={`rounded-xl border p-4 ${data.givenProductType === 'in_sachet'
                  ? 'border-primary-c_light bg-primary-c_light/5'
                  : 'border-primary-border/10 bg-background-secondary'
                  }`}
              >
                <HStack className="items-center">
                  <Box className="mr-3 rounded-full bg-primary-c_light/10 p-2">
                    <FileText size={20} color="#3B82F6" />
                  </Box>
                  <VStack className="flex-1">
                    <RadioLabel className="font-body text-sm font-medium text-typography-primary">
                      En sachet
                    </RadioLabel>
                    <Text className="mt-0.5 font-body text-xs text-typography-primary_light">
                      Fraction consommée
                    </Text>
                  </VStack>
                  <RadioIndicator className="h-5 w-5 rounded-full border border-primary-c_light">
                    <RadioIcon
                      as={Circle}
                      className="fill-primary-c_light text-primary-c_light"
                    />
                  </RadioIndicator>
                </HStack>
              </Radio>
            </VStack>
          </RadioGroup>
        </VStack>

        {/* Amount Input */}
        <VStack className="gap-3">
          <Text className="font-h4 text-base font-medium text-typography-primary">
            Quantité consommée
          </Text>

          {data.givenProductType === 'in_pot' ? (
            <VStack className="gap-2 h-20">
              <FormField field={{
                label: "Quantité en grammes (g)",
                type: 'number',
                default: 0,
                placeholder: "Ex: 120",
                name: 'quantity_g',
                minValue: 0,
                isRequire: true 
              }} value={(data.takenAmount as any)?.takenQuantity || 0}
                onChange={(_, value) => {
                  updateData({
                    takenAmount: { takenQuantity: value },
                  });
                }} />

            </VStack>
          ) : (
            <VStack className="gap-2 h-20">
              <FormField
               field={{
                type: 'select',
                default: '',
                selectOptions: APPETITE_TEST_PRODUCT_TAKEN_FRACTION,
                label: "Fraction consommée",
                name: "",
                  placeholder:"Sélectionner une fraction"
               }}
               value={(data.takenAmount as any)?.takenFraction}
               onChange={(_,value) => {
                 updateData({
                    takenAmount: { takenFraction: value as any },
                  });
               }}
              />
        
            </VStack>
          )}
        </VStack>

        {/* Patient Weight */}
        <VStack className="gap-3">
          <Text className="font-h4 text-base font-medium text-typography-primary">
            Informations du patient
          </Text>
          <VStack className="gap-2 h-20">
            <FormField field={{
              label: "Poids en kilogrammes (kg)",
              default: 0,
              type: 'number',
              name: "weight",
              minValue: 0,
              maxValue: 100,
              isRequire: true 
            }} 
            value={data.patientWeight}
             onChange={(_, value) => {
              updateData({ patientWeight: value });
             }}
            />
     
          </VStack>
        </VStack>
      </VStack>
    );
  });
