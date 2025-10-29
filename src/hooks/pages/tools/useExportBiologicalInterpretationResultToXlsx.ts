import { downloadAndCacheFile, loadXlsxTemplate } from '@/utils';
import { BiologicalInterpretationResultDataType } from './../../../store/biologicalInterpretationResultStore';
import { useCallback, useMemo } from 'react';
import { CORE_CONFIG } from '@/adapter/config/core';
import { type WorkSheet, utils, write } from 'xlsx';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export function useExportBiologicalInterpretationResultToXlsx() {
  const mapDataToRow = useMemo(
    () =>
      (
        data: BiologicalInterpretationResultDataType,
        headers: string[]
      ): string[] => {
        const rawData = {
          patient_name: data.name,
          id: data.id,
          age_in_day: data.usedData.patientInfo.age_in_day,
          age_in_month: data.usedData.patientInfo.age_in_month,
          sex: data.usedData.patientInfo.sex,
          birthday: data.usedData.patientInfo.birthday || '',
          selected_biomarkers: data.usedData.selectedBiomarkers.join(', '),
          created_at: new Date(data.createdAt).toDateString(),
          ...Object.entries(data.usedData.biomarkerValues).reduce(
            (acc, [key, value]) => ({
              ...acc,
              [`biomarker_${key}`]: String(value || ''),
            }),
            {}
          ),
          interpretation_count: data.result.length,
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
    async (data: BiologicalInterpretationResultDataType[]) => {
      try {
        // Define headers for biological interpretation export
        const headers = [
          'Nom du patient',
          'ID',
          'Âge en jours',
          'Âge en mois',
          'Sexe',
          'Date de naissance',
          'Biomarqueurs sélectionnés',
          'Date de création',
          "Nombre d'interprétations",
        ];

        const keys = [
          'patient_name',
          'id',
          'age_in_day',
          'age_in_month',
          'sex',
          'birthday',
          'selected_biomarkers',
          'created_at',
          'interpretation_count',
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
          { wch: 15 }, // Âge en jours
          { wch: 15 }, // Âge en mois
          { wch: 10 }, // Sexe
          { wch: 15 }, // Date de naissance
          { wch: 30 }, // Biomarqueurs sélectionnés
          { wch: 15 }, // Date de création
          { wch: 20 }, // Nombre d'interprétations
        ];
        const newWorkbook = utils.book_new();
        utils.book_append_sheet(
          newWorkbook,
          newWorksheet,
          'Interprétations Biologiques'
        );
        const wbout = write(newWorkbook, {
          type: 'base64',
          bookType: 'xlsx',
        });
        const fileUri =
          FileSystem.cacheDirectory +
          'donnees_interpretation_biologique.malnutrix.xlsx';
        await FileSystem.writeAsStringAsync(fileUri, wbout, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // Vérifier si le partage est disponible
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: "Exporter les données d'interprétation biologique",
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
