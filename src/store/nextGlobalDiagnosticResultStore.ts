import {
  GrowthIndicatorValueDto,
  BiologicalAnalysisInterpretationDto,
} from '@/core/evaluation';
import { DiagnosticResultDto } from '@/core/evaluation/application/dtos/diagnostic_rule';
import { ClinicalEvaluationResultDto } from '@/core/evaluation/application/dtos/next/clinical';
import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit';

export type NextGlobalDiagnosticResultDataType = {
  name: string;
  id: string;
  patientContext: {
    age_in_day: number;
    sex: string;
  };
  usedData: {
    context: any; // Patient context
    anthropometricData: any; // Anthropometric data
    clinicalData: any[]; // Clinical data fields
    biologicalData: any; // Biological data
  };
  result: {
    globalDiagnostics: DiagnosticResultDto[];
    growthIndicatorValues: GrowthIndicatorValueDto[];
    clinicalAnalysis: ClinicalEvaluationResultDto[];
    biologicalInterpretation: BiologicalAnalysisInterpretationDto[];
  };
  createdAt: string;
};

export type NextGlobalDiagnosticResultHistory = {
  histories: NextGlobalDiagnosticResultDataType[];
};

type AddNextGlobalDiagnosticResultData = {
  name: string;
  patientContext: NextGlobalDiagnosticResultDataType['patientContext'];
  usedData: NextGlobalDiagnosticResultDataType['usedData'];
  result: NextGlobalDiagnosticResultDataType['result'];
};

const initialState: NextGlobalDiagnosticResultHistory = {
  histories: [],
};

export const nextGlobalDiagnosticSlice = createSlice({
  name: 'nextGlobalDiagnosticResultHistory',
  initialState,
  reducers: {
    addNextGlobalDiagnosticResult(
      state,
      action: PayloadAction<AddNextGlobalDiagnosticResultData>
    ) {
      state.histories.push({
        createdAt: new Date().toISOString(),
        id: nanoid(),
        name: action.payload.name,
        patientContext: action.payload.patientContext,
        result: action.payload.result,
        usedData: action.payload.usedData,
      });
    },
    deleteNextGlobalDiagnosticResult(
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
  addNextGlobalDiagnosticResult,
  deleteNextGlobalDiagnosticResult,
} = nextGlobalDiagnosticSlice.actions;
export const nextGlobalDiagnosticResultReducer =
  nextGlobalDiagnosticSlice.reducer;
