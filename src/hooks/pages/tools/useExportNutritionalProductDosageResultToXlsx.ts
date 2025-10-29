import { downloadAndCacheFile, loadXlsxTemplate } from '@/utils';
import { NutritionalProductDosageResultDataType } from './../../../store/nutritionalProductDosageResultStore';
import { useCallback, useMemo } from 'react';
import { CORE_CONFIG } from '@/adapter/config/core';
import { type WorkSheet, utils, write } from 'xlsx';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export function useExportNutritionalProductDosageResultToXlsx() {
  const mapDataToRow = useMemo(
    () =>
      (
        data: NutritionalProductDosageResultDataType,
        headers: string[]
      ): string[] => {
        const rawData = {
          patient_name: data.name,
          id: data.id,
          product_type: data.usedData.productType,
          calculated_quantity_min: data.usedData.calculatedQuantity.minValue,
          calculated_quantity_max:
            data.usedData.calculatedQuantity.maxValue || '',
          calculated_quantity_unit: data.usedData.calculatedQuantity.unit,
          feeding_frequencies: data.usedData.feedingFrequencies.join('-'),
          created_at: new Date(data.createdAt).toDateString(),
          ...Object.entries(data.usedData.recommendedQuantity.values).reduce(
            (acc, [freq, value]) => ({
              ...acc,
              [`recommended_quantity_${freq}`]: value,
            }),
            {}
          ),
        };
        const row: string[] = [];
        headers.forEach(key => {
          row.push(String((rawData as any)[key] ?? ''));
        });
        return row;
      },
    []
  );
  const applyTemplateStyles = useMemo(
    () => (newWorksheet: WorkSheet, templateWorksheet: WorkSheet) => {
      if (templateWorksheet['!cols']) {
        newWorksheet['!cols'] = templateWorksheet['!cols'];
      }
      if (templateWorksheet['!rows']) {
        newWorksheet['!rows'] = templateWorksheet['!rows'];
      }
    },
    []
  );
  const exportToXlsx = useCallback(
    async (data: NutritionalProductDosageResultDataType[]) => {
      try {
        // Define headers for nutritional product dosage export
        const headers = [
          'Nom du patient',
          'ID',
          'Type de produit',
          'Quantité calculée min',
          'Quantité calculée max',
          'Unité quantité calculée',
          "Fréquences d'alimentation",
          'Date de création',
          'Quantité recommandée 1x/jour',
          'Quantité recommandée 2x/jour',
          'Quantité recommandée 3x/jour',
          'Quantité recommandée 4x/jour',
          'Quantité recommandée 5x/jour',
          'Quantité recommandée 6x/jour',
        ];

        const keys = [
          'patient_name',
          'id',
          'product_type',
          'calculated_quantity_min',
          'calculated_quantity_max',
          'calculated_quantity_unit',
          'feeding_frequencies',
          'created_at',
          'recommended_quantity_1',
          'recommended_quantity_2',
          'recommended_quantity_3',
          'recommended_quantity_4',
          'recommended_quantity_5',
          'recommended_quantity_6',
        ];

        const newData = [headers];
        data.forEach(item => {
          const row = mapDataToRow(item, keys);
          newData.push(row);
        });
        const newWorksheet = utils.aoa_to_sheet(newData as any);
        // Set column widths
        newWorksheet['!cols'] = [
          { wch: 20 }, // Nom du patient
          { wch: 10 }, // ID
          { wch: 20 }, // Type de produit
          { wch: 20 }, // Quantité calculée min
          { wch: 20 }, // Quantité calculée max
          { wch: 25 }, // Unité quantité calculée
          { wch: 25 }, // Fréquences d'alimentation
          { wch: 15 }, // Date de création
          { wch: 25 }, // Quantité recommandée 1x/jour
          { wch: 25 }, // Quantité recommandée 2x/jour
          { wch: 25 }, // Quantité recommandée 3x/jour
          { wch: 25 }, // Quantité recommandée 4x/jour
          { wch: 25 }, // Quantité recommandée 5x/jour
          { wch: 25 }, // Quantité recommandée 6x/jour
        ];
        const newWorkbook = utils.book_new();
        utils.book_append_sheet(
          newWorkbook,
          newWorksheet,
          'Dosages Produits Nutritionnels'
        );
        const wbout = write(newWorkbook, {
          type: 'base64',
          bookType: 'xlsx',
        });
        const fileUri =
          FileSystem.cacheDirectory +
          'donnees_dosage_produit_nutritionnel.malnutrix.xlsx';
        await FileSystem.writeAsStringAsync(fileUri, wbout, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // Vérifier si le partage est disponible
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: 'Exporter les données de dosage produit nutritionnel',
            UTI: 'com.microsoft.excel.xlsx',
          });
        } else {
          Alert.alert(
            'Fichier créé',
            `Le fichier a été créé avec succès dans: ${fileUri}`
          );
        }
      } catch (error) {
        console.error('Erreur lors de la création du fichier:', error);
        Alert.alert('Erreur', 'Impossible de créer le fichier Excel');
        return null;
      }
    },
    [applyTemplateStyles, mapDataToRow]
  );
  return exportToXlsx;
}
