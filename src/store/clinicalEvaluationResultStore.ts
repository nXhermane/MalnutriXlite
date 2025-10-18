import { ClinicalEvaluationResultDto } from "@/core/evaluation/application/dtos/next/clinical";
import { NextClinicalDtos } from "@/core/evaluation/application/dtos/next";
import { createSlice, nanoid, PayloadAction } from "@reduxjs/toolkit";
import { Sex } from "@/core/shared";

export type ClinicalEvaluationResultDataType = {
  name: string;
  id: string;
  patientContext: {
    age_in_day: number,
    age_in_month: number,
    sex: Sex,
  };
  selectedFields: string[];
  evaluationResults: ClinicalEvaluationResultDto[];
  interpretationResults: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
  createdAt: string;
};

export type ClinicalEvaluationResultHistory = {
  histories: ClinicalEvaluationResultDataType[];
};

type AddClinicalEvaluationResultData = {
  name: string;
  patientContext: ClinicalEvaluationResultDataType["patientContext"];
  selectedFields: string[];
  evaluationResults: ClinicalEvaluationResultDto[];
  interpretationResults: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
};

const initialState: ClinicalEvaluationResultHistory = {
  histories: [],
};

export const clinicalEvaluationSlice = createSlice({
  name: "clinicalEvaluationResultHistory",
  initialState,
  reducers: {
    addClinicalEvaluationResult(
      state,
      action: PayloadAction<AddClinicalEvaluationResultData>
    ) {
      state.histories.push({
        createdAt: new Date().toISOString(),
        id: nanoid(),
        name: action.payload.name,
        patientContext: action.payload.patientContext,
        selectedFields: action.payload.selectedFields,
        evaluationResults: action.payload.evaluationResults,
        interpretationResults: action.payload.interpretationResults,
      });
    },
    deleteClinicalEvaluationResult(
      state,
      action: PayloadAction<{ id: string }>
    ) {
      const resultIndex = state.histories.findIndex(
        result => result.id === action.payload.id
      );
      if (resultIndex !== -1) state.histories.splice(resultIndex, 1);
    },
  },
});

export const {
  addClinicalEvaluationResult,
  deleteClinicalEvaluationResult,
} = clinicalEvaluationSlice.actions;
export const clinicalEvaluationResultReducer =
  clinicalEvaluationSlice.reducer;