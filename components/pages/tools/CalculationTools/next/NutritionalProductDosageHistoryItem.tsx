import React, { memo } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import { NutritionalProductDosageResultDataType } from '@/src/store/nutritionalProductDosageResultStore';
import { Trash2, Eye } from 'lucide-react-native';
import { useUI } from '@/src/context';

interface NutritionalProductDosageHistoryItemProps {
  item: NutritionalProductDosageResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const NutritionalProductDosageHistoryItem: React.NamedExoticComponent<NutritionalProductDosageHistoryItemProps> =
  memo<NutritionalProductDosageHistoryItemProps>(
    ({ item, onDelete, onView }) => {
      const { colorMode } = useUI();

      const handleDelete = () => {
        Alert.alert(
          'Suppression',
          `Voulez-vous vraiment supprimer "${item.name}" ?`,
          [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', onPress: onDelete, style: 'destructive' },
          ]
        );
      };

      return (
        <TouchableOpacity onPress={onView}>
          <VStack className="mb-3 rounded-xl border border-primary-border/10 bg-background-secondary p-4">
            <HStack className="mb-2 items-start justify-between">
              <VStack className="flex-1">
                <Text className="mb-1 font-h4 text-sm font-medium text-typography-primary">
                  {item.name}
                </Text>
                <Text className="font-body text-xs text-typography-primary_light">
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </VStack>
              <TouchableOpacity onPress={handleDelete} className="p-1">
                <Trash2
                  size={16}
                  color={colorMode === 'light' ? '#ef4444' : '#dc2626'}
                />
              </TouchableOpacity>
            </HStack>

            <VStack className="gap-1">
              <HStack className="items-center gap-2">
                <Box className="h-2 w-2 rounded-full bg-primary-c_light" />
                <Text className="font-body text-xs text-typography-primary_light">
                  Quantité:{' '}
                  {item.usedData.calculatedQuantity.maxValue
                    ? `${item.usedData.calculatedQuantity.minValue}-${item.usedData.calculatedQuantity.maxValue}`
                    : `Au moins ${item.usedData.calculatedQuantity.minValue}`}{' '}
                  {item.usedData.calculatedQuantity.unit}
                </Text>
              </HStack>
              <HStack className="items-center gap-2">
                <Box className="h-2 w-2 rounded-full bg-blue-500" />
                <Text className="font-body text-xs text-typography-primary_light">
                  Fréquence: {item.usedData.feedingFrequencies.join('-')}{' '}
                  fois/jour
                </Text>
              </HStack>
            </VStack>
          </VStack>
        </TouchableOpacity>
      );
    }
  );
