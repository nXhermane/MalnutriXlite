import { useCallback } from 'react';
import { ClinicalEvaluationResultDataType } from '@/src/store/clinicalEvaluationResultStore';
import { type WorkSheet, utils, write } from 'xlsx';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export function useExportClinicalEvaluationResultToXlsx() {
  const exportToXlsx = useCallback(
    async (data: ClinicalEvaluationResultDataType[]) => {
      try {
        // Define headers for clinical evaluation export
        const headers = [
          "Nom de l'évaluation",
          'Date de création',
          'Date de naissance',
          'Sexe',
          'Champs sélectionnés',
          'Signes cliniques présents',
          'Analyses nutritionnelles',
        ];

        const keys = [
          'evaluation_name',
          'created_at',
          'birthday',
          'sex',
          'selected_fields_count',
          'present_signs_count',
          'analyses_count',
        ];

        const newData = [headers];
        data.forEach(item => {
          const row = [
            item.name,
            new Date(item.createdAt).toLocaleDateString('fr-FR'),
            new Date(item.patientContext.birthday).toLocaleDateString('fr-FR'),
            item.patientContext.sex === 'M' ? 'Masculin' : 'Féminin',
            item.selectedFields.length.toString(),
            item.evaluationResults.filter(r => r.isPresent).length.toString(),
            item.interpretationResults.length.toString(),
          ];
          newData.push(row);
        });

        const newWorksheet = utils.aoa_to_sheet(newData as any);
        // Set column widths
        newWorksheet['!cols'] = [
          { wch: 25 }, // Nom de l'évaluation
          { wch: 20 }, // Date de création
          { wch: 20 }, // Date de naissance
          { wch: 15 }, // Sexe
          { wch: 20 }, // Champs sélectionnés
          { wch: 25 }, // Signes cliniques présents
          { wch: 25 }, // Analyses nutritionnelles
        ];

        const newWorkbook = utils.book_new();
        utils.book_append_sheet(
          newWorkbook,
          newWorksheet,
          'Évaluations Cliniques'
        );
        const wbout = write(newWorkbook, {
          type: 'base64',
          bookType: 'xlsx',
        });

        const fileUri =
          FileSystem.cacheDirectory +
          'donnees_evaluation_clinique.malnutrix.xlsx';
        await FileSystem.writeAsStringAsync(fileUri, wbout, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Vérifier si le partage est disponible
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: "Exporter les données d'évaluation clinique",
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
    []
  );
  return exportToXlsx;
}
