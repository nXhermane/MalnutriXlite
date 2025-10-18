import { usePediatricApp } from "@/adapter";
import { FakeBlur, FormButton } from "@/components/custom";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import {
  AppetiteTestResultDto,
  EvaluateAppetiteRequest,
} from "@/core/nutrition_care";
import React, { memo, useState, useEffect } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { AppetiteTestResultModal } from "./AppetiteTestResultModal";
import { AppetiteTestSavingLabelModal } from "./AppetiteTestSavedLabelModal";
import { useDispatch } from "react-redux";
import { addAppetiteTestResult } from "@/src/store/appetiteTestResultStore";
import { AppetiteTestIntroModal } from "./AppetiteTestIntroModal";
import { AppetiteTestForm } from "./AppetiteTestForm";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FadeInCardY } from "@/components/custom/motion";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/src/context";
import { X } from "lucide-react-native";
import {
  APPETITE_TEST_PRODUCT_TYPE,
  APPETITE_TEST_SACHET_FRACTION_PARTITION,
} from "@/core/evaluation";

export const AppetiteTestPanel: React.NamedExoticComponent = memo(() => {
  const {
    evaluationServices: { appetiteTest },
  } = usePediatricApp();
  const dispatch = useDispatch();
  const [appetiteTestResult, setAppetiteTestResult] =
    useState<AppetiteTestResultDto | null>(null);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [showIntroModal, setShowIntroModal] = useState<boolean>(false);
  const [currentFormData, setCurrentFormData] =
    useState<EvaluateAppetiteRequest | null>(null);
  const [appetiteTestData, setAppetiteTestData] =
    useState<EvaluateAppetiteRequest>({
      givenProductType: APPETITE_TEST_PRODUCT_TYPE.IN_POT,
      patientWeight: 0,
      takenAmount: {
        takenFraction: APPETITE_TEST_SACHET_FRACTION_PARTITION.ONE_THIRD,
      },
    });
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Check if intro modal should be shown
  useEffect(() => {
    const checkIntroModal = async () => {
      try {
        const dontShow = await AsyncStorage.getItem(
          "appetite_test_intro_shown"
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
        await AsyncStorage.setItem("appetite_test_intro_shown", "true");
      } catch (error) {
        console.error("Error saving intro modal preference:", error);
      }
    }
  };


  const handleSaveResult = () => {
    setShowSaveModal(true);
  };

  const handleSaveConfirm = (labelData: { label: string }) => {
    if (appetiteTestResult && currentFormData) {
      dispatch(
        addAppetiteTestResult({
          name: labelData.label,
          usedData: {
            productType: currentFormData.givenProductType,
            patientWeight: currentFormData.patientWeight,
            takenAmount: currentFormData.takenAmount,
          },
          result: appetiteTestResult,
        })
      );
    }
    setShowSaveModal(false);
    setShowResultModal(false);
  };

  const [onSubmit, setOnSubmit] = useState<boolean>(false);
  const [onError, setOnError] = useState<boolean>(false);
  const [onSuccess, setOnSuccess] = useState<boolean>(false);

  const handleSubmit = async () => {
    setOnSubmit(true);
    setOnError(false);
    setOnSuccess(false);
    try {
      const result = await appetiteTest.evaluateAppetite(appetiteTestData);
      if ("data" in result) {
        console.log(result.data);
        setCurrentFormData(appetiteTestData);
        setShowResultModal(true);
        setAppetiteTestResult(result.data);
        setOnSuccess(true);
      } else {
        const _errorContent = JSON.stringify(result.content);
        setOnError(true);
        toast.show(
          "Error",
          "Erreur lors du test",
          "Veillez vérifier les données entrées et réessayer"
        );
      }
    } catch (err) {
      setOnError(true);
      toast.show(
        "Error",
        "Erreur lors du test",
        "Veillez vérifier les données entrées et réessayer"
      );
    }
    setOnSubmit(false);
  };

  return (
    <React.Fragment>
      <VStack className="flex-1 bg-background-primary">
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          keyboardShouldPersistTaps="handled"
        >
          <VStack className="mt-5 gap-4">
            <FadeInCardY delayNumber={2}>
              <VStack className="mx-4 gap-4 rounded-xl bg-background-secondary px-6 py-6">
                <AppetiteTestForm
                  data={appetiteTestData}
                  onChange={setAppetiteTestData}
                />
              </VStack>
            </FadeInCardY>
          </VStack>
        </KeyboardAwareScrollView>
      </VStack>
      <HStack className="absolute bottom-0 w-full overflow-hidden rounded-xl">
        <FakeBlur className="w-full px-8 py-4">
          <FormButton
            handleSubmit={handleSubmit}
            onError={onError}
            onSubmit={onSubmit}
            onSucess={onSuccess}
          >
            Effectuer le test d'appétit
          </FormButton>
        </FakeBlur>
      </HStack>
      <AppetiteTestResultModal
        isVisible={showResultModal}
        onClose={() => setShowResultModal(false)}
        onSave={handleSaveResult}
        data={appetiteTestResult || undefined}
      />
      <AppetiteTestSavingLabelModal
        isOpen={showSaveModal}
        onClose={(value) => {
          if (value) {
            handleSaveConfirm(value);
          } else {
            setShowSaveModal(false);
          }
        }}
      />

      <AppetiteTestIntroModal
        isVisible={showIntroModal}
        onClose={() => setShowIntroModal(false)}
        title="Test d'Appétit"
        description="Évaluez l'appétit de vos patients pédiatriques en mesurant leur consommation de nourriture. Sélectionnez le type de produit et saisissez les informations nécessaires pour obtenir une évaluation précise de l'appétit."
        onDontShowAgain={handleIntroModalClose}
      />
    </React.Fragment>
  );
});
