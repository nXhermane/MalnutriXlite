import React, { memo } from 'react';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import { Input, InputField } from '@/components/ui/input';
import {
  Radio,
  RadioGroup,
  RadioIcon,
  RadioIndicator,
  RadioLabel,
} from '@/components/ui/radio';
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectIcon,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectScrollView,
  SelectTrigger,
} from '@/components/ui/select';
import {
  ChevronDownIcon,
  Circle,
  Package,
  FileText,
} from 'lucide-react-native';
import { APPETITE_TEST_PRODUCT_TAKEN_FRACTION } from '@/src/constants/ui';
import { EvaluateAppetiteRequest } from '@/core/nutrition_care';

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
                className={`rounded-xl border p-4 ${
                  data.givenProductType === 'in_pot'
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
                className={`rounded-xl border p-4 ${
                  data.givenProductType === 'in_sachet'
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
            <VStack className="gap-2">
              <Text className="font-body text-sm text-typography-primary_light">
                Quantité en grammes (g)
              </Text>
              <Input className="h-12 rounded-xl border border-primary-border/10 bg-background-secondary data-[focus=true]:border-primary-c_light">
                <InputField
                  className="font-body text-base"
                  placeholder="Ex: 120"
                  keyboardType="numeric"
                  value={String((data.takenAmount as any)?.takenQuantity || '')}
                  onChangeText={value => {
                    const quantity = Number(value);
                    if (!isNaN(quantity) && quantity >= 0) {
                      updateData({
                        takenAmount: { takenQuantity: quantity },
                      });
                    }
                  }}
                />
              </Input>
            </VStack>
          ) : (
            <VStack className="gap-2">
              <Text className="font-body text-sm text-typography-primary_light">
                Fraction consommée
              </Text>
              <Select
                selectedValue={(data.takenAmount as any)?.takenFraction}
                onValueChange={value => {
                  updateData({
                    takenAmount: { takenFraction: value as any },
                  });
                }}
              >
                <SelectTrigger className="h-12 rounded-xl border border-primary-border/10 bg-background-secondary data-[focus=true]:border-primary-c">
                  <SelectInput
                    className="font-body text-base font-normal text-typography-primary/80"
                    placeholder="Sélectionner une fraction"
                  />
                  <SelectIcon
                    as={ChevronDownIcon}
                    className="mr-2 h-5 w-5 text-typography-primary_light"
                  />
                </SelectTrigger>
                <SelectPortal>
                  <SelectBackdrop />
                  <SelectContent className="max-h-[60vh] rounded-xl bg-background-secondary">
                    <SelectDragIndicatorWrapper>
                      <SelectDragIndicator className="h-1 w-5 rounded-sm border-0 bg-primary-c_light" />
                    </SelectDragIndicatorWrapper>
                    <SelectScrollView>
                      {APPETITE_TEST_PRODUCT_TAKEN_FRACTION.map(
                        (item, index) => (
                          <SelectItem
                            key={index}
                            label={item.label}
                            value={item.value}
                            className="py-3"
                          />
                        )
                      )}
                    </SelectScrollView>
                  </SelectContent>
                </SelectPortal>
              </Select>
            </VStack>
          )}
        </VStack>

        {/* Patient Weight */}
        <VStack className="gap-3">
          <Text className="font-h4 text-base font-medium text-typography-primary">
            Informations du patient
          </Text>
          <VStack className="gap-2">
            <Text className="font-body text-sm text-typography-primary_light">
              Poids en kilogrammes (kg)
            </Text>
            <Input className="h-12 rounded-xl border border-primary-border/10 bg-background-secondary data-[focus=true]:border-primary-c_light">
              <InputField
                className="font-body text-base"
                placeholder="Ex: 8.5"
                keyboardType="numeric"
                value={String(data.patientWeight || '')}
                onChangeText={value => {
                  const weight = Number(value);
                  if (!isNaN(weight) && weight >= 0 && weight <= 70) {
                    updateData({ patientWeight: weight });
                  }
                }}
              />
            </Input>
          </VStack>
        </VStack>
      </VStack>
    );
  });
