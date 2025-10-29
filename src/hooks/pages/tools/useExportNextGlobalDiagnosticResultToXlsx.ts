import { downloadAndCacheFile, loadXlsxTemplate } from '@/utils';
import { NextGlobalDiagnosticResultDataType } from './../../../store';
import { useCallback, useMemo } from 'react';
import { CORE_CONFIG } from '@/adapter/config/core';
import { type WorkSheet, utils, write } from 'xlsx';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export function useExportNextGlobalDiagnosticResultToXlsx() {
  const mapDataToRow = useMemo(
    () =>
      (
        data: NextGlobalDiagnosticResultDataType,
        headers: string[]
      ): string[] => {
        const rawData = {
          patient_name: data.name,
          id: data.id,
          sex: data.patientContext.sex,
          birthday: new Date(data.patientContext.birthday).toDateString(),
          created_at: new Date(data.createdAt).toDateString(),
          global_diagnostics_count: data.result.globalDiagnostics.length,
          growth_indicators_count: data.result.growthIndicatorValues.length,
          clinical_analysis_count: data.result.clinicalAnalysis.length,
          biological_interpretation_count:
            data.result.biologicalInterpretation.length,
          // Add more fields as needed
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
    async (data: NextGlobalDiagnosticResultDataType[]) => {
      try {
        // For now, use the anthropometric template as a base
        const templateUri = await downloadAndCacheFile(
          CORE_CONFIG.anthropometricCalculatorResultExportTemplateUrl
        );
        if (!templateUri) return null;
        const templateWorkbook = await loadXlsxTemplate(templateUri);
        if (!templateWorkbook) return null;
        const sheetName = templateWorkbook.SheetNames[0];
        const worksheet = templateWorkbook.Sheets[sheetName];
        const templateData = utils.sheet_to_json(worksheet, {
          header: 1,
          defval: '',
        });
        const keys = templateData[0];
        const headers = templateData[1];

        const newData = [headers];
        data.forEach(item => {
          const row = mapDataToRow(item, keys as string[]);
          newData.push(row);
        });
        const newWorksheet = utils.aoa_to_sheet(newData as any);
        applyTemplateStyles(newWorksheet, worksheet);
        const newWorkbook = utils.book_new();
        utils.book_append_sheet(newWorkbook, newWorksheet, sheetName);
        const wbout = write(newWorkbook, {
          type: 'base64',
          bookType: 'xlsx',
        });
        const fileUri =
          FileSystem.cacheDirectory +
          'donnees_diagnostic_global.malnutrix.xlsx';
        await FileSystem.writeAsStringAsync(fileUri, wbout, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // Vérifier si le partage est disponible
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: 'Exporter les données de diagnostic global',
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
