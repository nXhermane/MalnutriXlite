import React, { memo } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import { BiologicalInterpretationResultDataType } from '@/src/store/biologicalInterpretationResultStore';
import { Trash2 } from 'lucide-react-native';
import { useUI } from '@/src/context';

interface BiologicalInterpretationHistoryItemProps {
  item: BiologicalInterpretationResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const BiologicalInterpretationHistoryItem: React.NamedExoticComponent<BiologicalInterpretationHistoryItemProps> =
  memo<BiologicalInterpretationHistoryItemProps>(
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

      const formatDate = (dateString: string) => {
        try {
          const date = new Date(dateString);
          const day = date.getDate().toString().padStart(2, '0');
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const year = date.getFullYear();
          const hours = date.getHours().toString().padStart(2, '0');
          const minutes = date.getMinutes().toString().padStart(2, '0');
          return `${day}/${month}/${year} à ${hours}:${minutes}`;
        } catch {
          return dateString;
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
                  {formatDate(item.createdAt)}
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
                  Patient: {item.usedData.patientInfo.age_in_month} mois,{' '}
                  {item.usedData.patientInfo.sex === 'M' ? 'Garçon' : 'Fille'}
                </Text>
              </HStack>
              <HStack className="items-center gap-2">
                <Box className="h-2 w-2 rounded-full bg-blue-500" />
                <Text className="font-body text-xs text-typography-primary_light">
                  Biomarqueurs: {item.usedData.selectedBiomarkers.length}{' '}
                  sélectionnés
                </Text>
              </HStack>
              <HStack className="items-center gap-2">
                <Box className="h-2 w-2 rounded-full bg-green-500" />
                <Text className="font-body text-xs text-typography-primary_light">
                  Résultats: {item.result.length} interprétations
                </Text>
              </HStack>
            </VStack>
          </VStack>
        </TouchableOpacity>
      );
    }
  );
