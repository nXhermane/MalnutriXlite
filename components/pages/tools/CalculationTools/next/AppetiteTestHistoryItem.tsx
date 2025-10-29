import React, { memo } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import { AppetiteTestResultDataType } from '@/src/store/appetiteTestResultStore';
import { Trash2, Eye } from 'lucide-react-native';
import { useUI } from '@/src/context';
import { APPETITE_TEST_RESULT_CODES } from '@/core/nutrition_care';

interface AppetiteTestHistoryItemProps {
  item: AppetiteTestResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const AppetiteTestHistoryItem: React.NamedExoticComponent<AppetiteTestHistoryItemProps> =
  memo<AppetiteTestHistoryItemProps>(({ item, onDelete, onView }) => {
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

    const getResultText = (result: APPETITE_TEST_RESULT_CODES) => {
      switch (result) {
        case APPETITE_TEST_RESULT_CODES.GOOD:
          return 'Bon';
        case APPETITE_TEST_RESULT_CODES.BAD:
          return 'Faible';
        default:
          return 'Non Valid';
      }
    };

    const getResultColor = (result: APPETITE_TEST_RESULT_CODES) => {
      switch (result) {
        case APPETITE_TEST_RESULT_CODES.GOOD:
          return 'text-green-500';
        case APPETITE_TEST_RESULT_CODES.BAD:
          return 'text-red-500';
        default:
          return 'text-blue-500';
      }
    };

    return (
      <TouchableOpacity onPress={onView}>
        <VStack className="mb-3 rounded-xl border border-primary-border/10 bg-background-primary p-4">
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
                Résultat:{' '}
                <Text
                  className={`font-medium ${getResultColor(item.result.result)}`}
                >
                  {getResultText(item.result.result)}
                </Text>
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="h-2 w-2 rounded-full bg-blue-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Poids: {item.usedData.patientWeight} kg
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="h-2 w-2 rounded-full bg-green-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Produit:{' '}
                {item.usedData.productType === 'in_pot'
                  ? 'En pot'
                  : 'En sachet'}
              </Text>
            </HStack>
            {item.usedData.takenAmount.takenQuantity && (
              <HStack className="items-center gap-2">
                <Box className="h-2 w-2 rounded-full bg-purple-500" />
                <Text className="font-body text-xs text-typography-primary_light">
                  Quantité prise: {item.usedData.takenAmount.takenQuantity} g
                </Text>
              </HStack>
            )}
            {item.usedData.takenAmount.takenFraction && (
              <HStack className="items-center gap-2">
                <Box className="h-2 w-2 rounded-full bg-purple-500" />
                <Text className="font-body text-xs text-typography-primary_light">
                  Fraction prise: {item.usedData.takenAmount.takenFraction}
                </Text>
              </HStack>
            )}
          </VStack>
        </VStack>
      </TouchableOpacity>
    );
  });
