import React from 'react';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { getAnthroCodeLabel } from '@/utils';
import { AnthropometricCalculatorResultDataType } from '@/src/store';
import { useUI } from '@/src/context';
import { AnthroSystemCodes } from '@/core/constants';

interface HistoryItemProps {
  item: AnthropometricCalculatorResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const AnthropometricCalculatorHistoryItem: React.FC<
  HistoryItemProps
> = ({ item, onDelete, onView }) => {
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
    
             <HStack className="flex-wrap">
              {item.usedData.anthropometricData.map(item => (
                <VStack className="flex-grow gap-1" key={item.code}>
                  <Text className="font-body text-2xs uppercase text-typography-primary_light">
                    {getAnthroCodeLabel(item.code as AnthroSystemCodes, true)}
                  </Text>
                  <Text className="font-h4 text-2xs font-medium text-typography-primary">
                    {item.value} {item.unit}
                  </Text>
                </VStack>
              ))}
            </HStack>
              </VStack>
            </TouchableOpacity>
  );
};
