import React, { memo } from "react";
import { Alert, TouchableOpacity } from "react-native";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Box } from "@/components/ui/box";
import { BiologicalInterpretationResultDataType } from "@/src/store/biologicalInterpretationResultStore";
import { Trash2 } from "lucide-react-native";
import { useUI } from "@/src/context";

interface BiologicalInterpretationHistoryItemProps {
  item: BiologicalInterpretationResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const BiologicalInterpretationHistoryItem: React.NamedExoticComponent<BiologicalInterpretationHistoryItemProps> =
  memo<BiologicalInterpretationHistoryItemProps>(({ item, onDelete, onView }) => {
    const { colorMode } = useUI();

    const handleDelete = () => {
      Alert.alert(
        "Suppression",
        `Voulez-vous vraiment supprimer "${item.name}" ?`,
        [
          { text: "Annuler", style: "cancel" },
          { text: "Supprimer", onPress: onDelete, style: "destructive" },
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
        <VStack className="bg-background-primary border border-primary-border/10 rounded-xl p-4 mb-3">
          <HStack className="justify-between items-start mb-2">
            <VStack className="flex-1">
              <Text className="font-h4 text-sm font-medium text-typography-primary mb-1">
                {item.name}
              </Text>
              <Text className="font-body text-xs text-typography-primary_light">
                {formatDate(item.createdAt)}
              </Text>
            </VStack>
            <TouchableOpacity onPress={handleDelete} className="p-1">
              <Trash2 size={16} color={colorMode === "light" ? "#ef4444" : "#dc2626"} />
            </TouchableOpacity>
          </HStack>

          <VStack className="gap-1">
            <HStack className="items-center gap-2">
              <Box className="w-2 h-2 rounded-full bg-primary-c_light" />
              <Text className="font-body text-xs text-typography-primary_light">
                Patient: {item.usedData.patientInfo.age_in_month} mois, {item.usedData.patientInfo.sex === 'M' ? 'Garçon' : 'Fille'}
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="w-2 h-2 rounded-full bg-blue-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Biomarqueurs: {item.usedData.selectedBiomarkers.length} sélectionnés
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="w-2 h-2 rounded-full bg-green-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Résultats: {item.result.length} interprétations
              </Text>
            </HStack>
          </VStack>
        </VStack>
      </TouchableOpacity>
    );
  });