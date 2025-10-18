import { usePediatricApp } from "@/adapter";
import { FakeBlur, FormButton, Loading } from "@/components/custom";
import { ToolForm } from "@/components/pages/shared";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { AnthroSystemCodes } from "@/core/constants";
import { NextMedicinesDto } from "@/core/nutrition_care";

import { useForm } from "@/src/hooks";
import { useMedicineDosageForm } from "@/src/hooks/app/next";
import React, { memo, useState, useEffect } from "react";
import { MedicineDosageResultModal } from "./MedicineDosageResultModal";
import { MedicineDosageSavingLabelModal } from "./MedicineDosageSavedLabelModal";
import { useDispatch } from "react-redux";
import { addMedicineDosageResult } from "@/src/store/medicineDosageResultStore";
import { CalculationIntroModal } from "./CalculationIntroModal";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const MedicineDosagePanel: React.NamedExoticComponent = memo(() => {
  const {
    nutritionCareServices: { nextMedicine },
  } = usePediatricApp();
  const dispatch = useDispatch();
  const [medicineDosageResult, setMedicineDosageResult] = useState<
    NextMedicinesDto.MedicationDosageResultDto & { code: string }
  >();
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [showIntroModal, setShowIntroModal] = useState<boolean>(false);
  const [currentFormData, setCurrentFormData] = useState<any>(null);
  const { data, error, onLoading } = useMedicineDosageForm();

  // Check if intro modal should be shown
  useEffect(() => {
    const checkIntroModal = async () => {
      try {
        const dontShow = await AsyncStorage.getItem(
          "medicine_dosage_intro_shown"
        );
        if (!dontShow) {
          setShowIntroModal(true);
        }
      } catch (error) {
        console.error("Error checking intro modal preference:", error);
      }
    };
    checkIntroModal();
  }, []);

  const handleIntroModalClose = async (dontShowAgain: boolean) => {
    setShowIntroModal(false);
    if (dontShowAgain) {
      try {
        await AsyncStorage.setItem("medicine_dosage_intro_shown", "true");
      } catch (error) {
        console.error("Error saving intro modal preference:", error);
      }
    }
  };

  const { formRef, handleSubmit, onError, onSubmit, onSucess } = useForm({
    submitFn: async (data) => {
      const result = await nextMedicine.getDosage({
        code: data.medicine,
        context: {
          age_in_month: data.age[AnthroSystemCodes.AGE_IN_MONTH],
          weight: data[AnthroSystemCodes.WEIGHT],
        },
      });
      if ("data" in result) {
        setCurrentFormData(data);
        setShowResultModal(true);
        setMedicineDosageResult({ ...result.data, code: data.medicine });
      } else {
        const _errorContent = JSON.stringify(result.content);
        throw new Error(_errorContent);
      }
    },
  });

  const handleSaveResult = () => {
    setShowSaveModal(true);
  };

  const handleSaveConfirm = (labelData: { label: string }) => {
    if (medicineDosageResult && currentFormData) {
      dispatch(
        addMedicineDosageResult({
          name: labelData.label,
          usedData: {
            medicineCode: currentFormData.medicine,
            patientData: {
              ageInMonths: currentFormData.age[AnthroSystemCodes.AGE_IN_MONTH],
              weight: currentFormData[AnthroSystemCodes.WEIGHT],
            },
            dosageInfo: {
              dailyDosage: medicineDosageResult.dailyDosage,
              dailyFrequency: medicineDosageResult.dailyFrequency,
              administrationRoutes: [], // Will be populated from medicine info
            },
          },
          result: medicineDosageResult,
        })
      );
    }
    setShowSaveModal(false);
    setShowResultModal(false);
  };

  if (onLoading || !data) {
    return <Loading />;
  }

  return (
    <React.Fragment>
      <VStack className="flex-1 h-full w-full bg-background-secondary">
        <ToolForm
          formRef={formRef}
          schema={data.schema}
          zodSchema={data.zodSchema}
          title="Donnée du patient"
        />
      </VStack>
      <HStack className="absolute bottom-0 w-full overflow-hidden rounded-xl">
        <FakeBlur className="w-full px-8 py-4">
          <FormButton
            handleSubmit={handleSubmit}
            onError={onError}
            onSubmit={onSubmit}
            onSucess={onSucess}
          >
            Calculer le dosage
          </FormButton>
        </FakeBlur>
      </HStack>
      <MedicineDosageResultModal
        isVisible={showResultModal}
        onClose={() => setShowResultModal(false)}
        onSave={handleSaveResult}
        data={medicineDosageResult}
      />
      <MedicineDosageSavingLabelModal
        isOpen={showSaveModal}
        onClose={(value) => {
          if (value) {
            handleSaveConfirm(value);
          } else {
            setShowSaveModal(false);
          }
        }}
      />

      <CalculationIntroModal
        isVisible={showIntroModal}
        onClose={() => setShowIntroModal(false)}
        title="Calculateur de Dosage Médicamenteux"
        description="Déterminez les dosages appropriés des médicaments pour vos patients pédiatriques. Sélectionnez le médicament et saisissez les informations du patient pour obtenir des recommandations de dosage sûres et précises basées sur les normes médicales."
        onDontShowAgain={handleIntroModalClose}
      />
    </React.Fragment>
  );
});
