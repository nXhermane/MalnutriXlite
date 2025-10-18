import { downloadAndCacheFile, loadXlsxTemplate } from "@/utils";
import { AppetiteTestResultDataType } from "./../../../store/appetiteTestResultStore";
import { useCallback, useMemo } from "react";
import { CORE_CONFIG } from "@/adapter/config/core";
import { type WorkSheet, utils, write } from "xlsx";
import { Alert } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { APPETITE_TEST_RESULT_CODES } from "@/core/nutrition_care";

export function useExportAppetiteTestResultToXlsx() {
  const mapDataToRow = useMemo(
    () =>
      (
        data: AppetiteTestResultDataType,
        headers: string[]
      ): string[] => {
        const getResultText = (result: APPETITE_TEST_RESULT_CODES) => {
          switch (result) {
            case APPETITE_TEST_RESULT_CODES.GOOD:
              return "Bon";
            case APPETITE_TEST_RESULT_CODES.BAD:
              return "Faible";
            default:
              return "Non Valid";
          }
        };

        const rawData = {
          patient_name: data.name,
          id: data.id,
          product_type: data.usedData.productType === "in_pot" ? "En pot" : "En sachet",
          patient_weight: data.usedData.patientWeight,
          taken_quantity: data.usedData.takenAmount.takenQuantity || "",
          taken_fraction: data.usedData.takenAmount.takenFraction || "",
          test_result: getResultText(data.result.result),
          created_at: new Date(data.createdAt).toDateString(),
        };
        const row: string[] = [];
        headers.forEach(key => {
          row.push(String((rawData as any)[key] ?? ""));
        });
        return row;
      },
    []
  );

  const exportToXlsx = useCallback(
    async (data: AppetiteTestResultDataType[]) => {
      try {
        // Define headers for appetite test export
        const headers = [
          "Nom du patient",
          "ID",
          "Type de produit",
          "Poids du patient (kg)",
          "Quantité prise (g)",
          "Fraction prise",
          "Résultat du test",
          "Date de création"
        ];

        const keys = [
          "patient_name",
          "id",
          "product_type",
          "patient_weight",
          "taken_quantity",
          "taken_fraction",
          "test_result",
          "created_at"
        ];

        const newData = [headers];
        data.forEach(item => {
          const row = mapDataToRow(item, keys);
          newData.push(row);
        });
        const newWorksheet = utils.aoa_to_sheet(newData as any);
        // Set column widths
        newWorksheet["!cols"] = [
          { wch: 20 }, // Nom du patient
          { wch: 10 }, // ID
          { wch: 15 }, // Type de produit
          { wch: 18 }, // Poids du patient (kg)
          { wch: 18 }, // Quantité prise (g)
          { wch: 15 }, // Fraction prise
          { wch: 15 }, // Résultat du test
          { wch: 15 }  // Date de création
        ];
        const newWorkbook = utils.book_new();
        utils.book_append_sheet(newWorkbook, newWorksheet, "Tests d'Appétit");
        const wbout = write(newWorkbook, {
          type: "base64",
          bookType: "xlsx",
        });
        const fileUri =
          FileSystem.cacheDirectory + "donnees_test_appetit.malnutrix.xlsx";
        await FileSystem.writeAsStringAsync(fileUri, wbout, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // Vérifier si le partage est disponible
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            dialogTitle: "Exporter les données de test d'appétit",
            UTI: "com.microsoft.excel.xlsx",
          });
        } else {
          Alert.alert(
            "Fichier créé",
            `Le fichier a été créé avec succès dans: ${fileUri}`
          );
        }
      } catch (error) {
        console.error("Erreur lors de la création du fichier:", error);
        Alert.alert("Erreur", "Impossible de créer le fichier Excel");
        return null;
      }
    },
    [mapDataToRow]
  );
  return exportToXlsx;
}