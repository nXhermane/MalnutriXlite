import React, { memo } from "react";
import { Alert, TouchableOpacity } from "react-native";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Box } from "@/components/ui/box";
import { MedicineDosageResultDataType } from "@/src/store/medicineDosageResultStore";
import { Trash2, Eye } from "lucide-react-native";
import { useUI } from "@/src/context";

interface MedicineDosageHistoryItemProps {
  item: MedicineDosageResultDataType;
  onDelete: () => void;
  onView: () => void;
}

export const MedicineDosageHistoryItem: React.NamedExoticComponent<MedicineDosageHistoryItemProps> =
  memo<MedicineDosageHistoryItemProps>(({ item, onDelete, onView }) => {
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

    return (
      <TouchableOpacity onPress={onView}>
        <VStack className="bg-background-primary border border-primary-border/10 rounded-xl p-4 mb-3">
          <HStack className="justify-between items-start mb-2">
            <VStack className="flex-1">
              <Text className="font-h4 text-sm font-medium text-typography-primary mb-1">
                {item.name}
              </Text>
              <Text className="font-body text-xs text-typography-primary_light">
                {new Date(item.createdAt).toLocaleDateString()}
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
                Dosage: {"value" in item.usedData.dosageInfo.dailyDosage
                  ? item.usedData.dosageInfo.dailyDosage.value
                  : `${item.usedData.dosageInfo.dailyDosage.minValue} - ${item.usedData.dosageInfo.dailyDosage.maxValue}`} {item.usedData.dosageInfo.dailyDosage.unit}
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="w-2 h-2 rounded-full bg-blue-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Fréquence: {item.usedData.dosageInfo.dailyFrequency} fois/jour
              </Text>
            </HStack>
            <HStack className="items-center gap-2">
              <Box className="w-2 h-2 rounded-full bg-green-500" />
              <Text className="font-body text-xs text-typography-primary_light">
                Poids: {item.usedData.patientData.weight} kg
              </Text>
            </HStack>
          </VStack>
        </VStack>
      </TouchableOpacity>
    );
  });