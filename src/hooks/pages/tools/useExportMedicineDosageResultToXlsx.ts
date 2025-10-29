import { downloadAndCacheFile, loadXlsxTemplate } from '@/utils';
import { MedicineDosageResultDataType } from './../../../store/medicineDosageResultStore';
import { useCallback, useMemo } from 'react';
import { CORE_CONFIG } from '@/adapter/config/core';
import { type WorkSheet, utils, write } from 'xlsx';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export function useExportMedicineDosageResultToXlsx() {
  const mapDataToRow = useMemo(
    () =>
      (data: MedicineDosageResultDataType, headers: string[]): string[] => {
        const rawData = {
          patient_name: data.name,
          id: data.id,
          medicine_code: data.usedData.medicineCode,
          age_in_months: data.usedData.patientData.ageInMonths,
          weight: data.usedData.patientData.weight,
          daily_dosage_min:
            'minValue' in data.usedData.dosageInfo.dailyDosage
              ? data.usedData.dosageInfo.dailyDosage.minValue
              : '',
          daily_dosage_max:
            'maxValue' in data.usedData.dosageInfo.dailyDosage
              ? data.usedData.dosageInfo.dailyDosage.maxValue
              : '',
          daily_dosage_value:
            'value' in data.usedData.dosageInfo.dailyDosage
              ? data.usedData.dosageInfo.dailyDosage.value
              : '',
          daily_dosage_unit: data.usedData.dosageInfo.dailyDosage.unit,
          daily_frequency: data.usedData.dosageInfo.dailyFrequency,
          administration_routes:
            data.usedData.dosageInfo.administrationRoutes.join('-'),
          created_at: new Date(data.createdAt).toDateString(),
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
    async (data: MedicineDosageResultDataType[]) => {
      try {
        // Define headers for medicine dosage export
        const headers = [
          'Nom du patient',
          'ID',
          'Code médicament',
          'Âge (mois)',
          'Poids (kg)',
          'Dosage journalier min',
          'Dosage journalier max',
          'Dosage journalier valeur',
          'Unité dosage',
          'Fréquence journalière',
          "Voies d'administration",
          'Date de création',
        ];

        const keys = [
          'patient_name',
          'id',
          'medicine_code',
          'age_in_months',
          'weight',
          'daily_dosage_min',
          'daily_dosage_max',
          'daily_dosage_value',
          'daily_dosage_unit',
          'daily_frequency',
          'administration_routes',
          'created_at',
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
          { wch: 15 }, // Code médicament
          { wch: 12 }, // Âge (mois)
          { wch: 12 }, // Poids (kg)
          { wch: 18 }, // Dosage journalier min
          { wch: 18 }, // Dosage journalier max
          { wch: 20 }, // Dosage journalier valeur
          { wch: 15 }, // Unité dosage
          { wch: 20 }, // Fréquence journalière
          { wch: 25 }, // Voies d'administration
          { wch: 15 }, // Date de création
        ];
        const newWorkbook = utils.book_new();
        utils.book_append_sheet(
          newWorkbook,
          newWorksheet,
          'Dosages Médicaments'
        );
        const wbout = write(newWorkbook, {
          type: 'base64',
          bookType: 'xlsx',
        });
        const fileUri =
          FileSystem.cacheDirectory +
          'donnees_dosage_medicament.malnutrix.xlsx';
        await FileSystem.writeAsStringAsync(fileUri, wbout, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // Vérifier si le partage est disponible
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: 'Exporter les données de dosage médicament',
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
