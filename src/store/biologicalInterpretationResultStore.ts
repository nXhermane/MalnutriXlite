import { BiologicalAnalysisInterpretationDto } from '@/core/evaluation';
import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';

export type BiologicalInterpretationResultDataType = {
  name: string;
  id: string;
  usedData: {
    patientInfo: {
      age_in_day: number;
      age_in_month: number;
      sex: string;
      birthday?: string;
    };
    selectedBiomarkers: string[];
    biomarkerValues: Record<string, any>;
  };
  result: BiologicalAnalysisInterpretationDto[];
  createdAt: string;
};

export type BiologicalInterpretationResultHistory = {
  histories: BiologicalInterpretationResultDataType[];
};

type AddBiologicalInterpretationResultData = {
  name: string;
  usedData: BiologicalInterpretationResultDataType['usedData'];
  result: BiologicalAnalysisInterpretationDto[];
};

const initialState: BiologicalInterpretationResultHistory = {
  histories: [],
};

export const biologicalInterpretationSlice = createSlice({
  name: 'biologicalInterpretationResultHistory',
  initialState,
  reducers: {
    addBiologicalInterpretationResult(
      state,
      action: PayloadAction<AddBiologicalInterpretationResultData>
    ) {
      state.histories.push({
        createdAt: new Date().toISOString(),
        id: nanoid(),
        name: action.payload.name,
        result: action.payload.result,
        usedData: action.payload.usedData,
      });
    },
    deleteBiologicalInterpretationResult(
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
  addBiologicalInterpretationResult,
  deleteBiologicalInterpretationResult,
} = biologicalInterpretationSlice.actions;
export const biologicalInterpretationResultReducer =
  biologicalInterpretationSlice.reducer;
