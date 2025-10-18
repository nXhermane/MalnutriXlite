import { NextMedicinesDto } from "@/core/nutrition_care";
import { createSlice, nanoid, PayloadAction } from "@reduxjs/toolkit";

export type MedicineDosageResultDataType = {
  name: string;
  id: string;
  usedData: {
    medicineCode: string;
    patientData: {
      ageInMonths: number;
      weight: number;
    };
    dosageInfo: {
      dailyDosage: NextMedicinesDto.MedicationDosageResultDto["dailyDosage"];
      dailyFrequency: number;
      administrationRoutes: string[];
    };
  };
  result: NextMedicinesDto.MedicationDosageResultDto & { code: string };
  createdAt: string;
};

export type MedicineDosageResultHistory = {
  histories: MedicineDosageResultDataType[];
};

type AddMedicineDosageResultData = {
  name: string;
  usedData: MedicineDosageResultDataType["usedData"];
  result: NextMedicinesDto.MedicationDosageResultDto & { code: string };
};

const initialState: MedicineDosageResultHistory = {
  histories: [],
};

export const medicineDosageSlice = createSlice({
  name: "medicineDosageResultHistory",
  initialState,
  reducers: {
    addMedicineDosageResult(
      state,
      action: PayloadAction<AddMedicineDosageResultData>
    ) {
      state.histories.push({
        createdAt: new Date().toISOString(),
        id: nanoid(),
        name: action.payload.name,
        result: action.payload.result,
        usedData: action.payload.usedData,
      });
    },
    deleteMedicineDosageResult(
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
  addMedicineDosageResult,
  deleteMedicineDosageResult,
} = medicineDosageSlice.actions;
export const medicineDosageResultReducer =
  medicineDosageSlice.reducer;