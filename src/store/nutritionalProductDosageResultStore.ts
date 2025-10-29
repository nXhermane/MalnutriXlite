import { NutritionalProductDosageDto } from '@/core/nutrition_care/application/dtos/next';
import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';

export type NutritionalProductDosageResultDataType = {
  name: string;
  id: string;
  usedData: {
    productType: string;
    calculatedQuantity: { minValue: number; maxValue?: number; unit: string };
    feedingFrequencies: string[];
    recommendedQuantity: { values: { [freq: string]: number }; unit: string };
  };
  result: NutritionalProductDosageDto;
  createdAt: string;
};

export type NutritionalProductDosageResultHistory = {
  histories: NutritionalProductDosageResultDataType[];
};

type AddNutritionalProductDosageResultData = {
  name: string;
  usedData: NutritionalProductDosageResultDataType['usedData'];
  result: NutritionalProductDosageDto;
};

const initialState: NutritionalProductDosageResultHistory = {
  histories: [],
};

export const nutritionalProductDosageSlice = createSlice({
  name: 'nutritionalProductDosageResultHistory',
  initialState,
  reducers: {
    addNutritionalProductDosageResult(
      state,
      action: PayloadAction<AddNutritionalProductDosageResultData>
    ) {
      state.histories.push({
        createdAt: new Date().toISOString(),
        id: nanoid(),
        name: action.payload.name,
        result: action.payload.result,
        usedData: action.payload.usedData,
      });
    },
    deleteNutritionalProductDosageResult(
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
  addNutritionalProductDosageResult,
  deleteNutritionalProductDosageResult,
} = nutritionalProductDosageSlice.actions;
export const nutritionalProductDosageResultReducer =
  nutritionalProductDosageSlice.reducer;
