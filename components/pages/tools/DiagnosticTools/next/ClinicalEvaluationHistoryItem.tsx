import React, { memo } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Box } from '@/components/ui/box';
import { ClinicalEvaluationResultDataType } from '@/src/store/clinicalEvaluationResultStore';
import { Trash2 } from 'lucide-react-native';
import { useUI } from '@/src/context';

interface ClinicalEvaluationHistoryItemProps {
  item: ClinicalEvaluationResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const ClinicalEvaluationHistoryItem: React.NamedExoticComponent<ClinicalEvaluationHistoryItemProps> =
  memo<ClinicalEvaluationHistoryItemProps>(({ item, onDelete, onView }) => {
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
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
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
                Champs sélectionnés: {item.selectedFields.length}
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="h-2 w-2 rounded-full bg-blue-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Signes présents:{' '}
                {
                  item.evaluationResults.filter(result => result.isPresent)
                    .length
                }
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="h-2 w-2 rounded-full bg-green-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Analyses nutritionnelles: {item.interpretationResults.length}
              </Text>
            </HStack>
          </VStack>
        </VStack>
      </TouchableOpacity>
    );
  });
