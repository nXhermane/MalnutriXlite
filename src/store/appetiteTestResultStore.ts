import { AppetiteTestResultDto } from "@/core/nutrition_care";
import { createSlice, nanoid, PayloadAction } from "@reduxjs/toolkit";

export type AppetiteTestResultDataType = {
  name: string;
  id: string;
  usedData: {
    productType: string;
    patientWeight: number;
    takenAmount: {
      takenFraction?: string;
      takenQuantity?: number;
    };
  };
  result: AppetiteTestResultDto;
  createdAt: string;
};

export type AppetiteTestResultHistory = {
  histories: AppetiteTestResultDataType[];
};

type AddAppetiteTestResultData = {
  name: string;
  usedData: AppetiteTestResultDataType["usedData"];
  result: AppetiteTestResultDto;
};

const initialState: AppetiteTestResultHistory = {
  histories: [],
};

export const appetiteTestSlice = createSlice({
  name: "appetiteTestResultHistory",
  initialState,
  reducers: {
    addAppetiteTestResult(
      state,
      action: PayloadAction<AddAppetiteTestResultData>
    ) {
      state.histories.push({
        createdAt: new Date().toISOString(),
        id: nanoid(),
        name: action.payload.name,
        result: action.payload.result,
        usedData: action.payload.usedData,
      });
    },
    deleteAppetiteTestResult(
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
  addAppetiteTestResult,
  deleteAppetiteTestResult,
} = appetiteTestSlice.actions;
export const appetiteTestResultReducer =
  appetiteTestSlice.reducer;