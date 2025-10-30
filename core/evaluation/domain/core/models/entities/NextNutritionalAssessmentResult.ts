import {
  AggregateID,
  Entity,
  EntityPropsBaseType,
  handleError,
  Result,
} from '@shared';
import {
  GrowthIndicatorValue,
  CreateGrowthIndicatorValueProps,
} from '../../../anthropometry';
import {
  BiologicalAnalysisInterpretation,
  CreateBiologicalAnalysisInterpretationProps,
} from '../../../biological';
import { GlobalDiagnostic } from '../valueObjects';
import {
  ClinicalNutritionalAnalysisResult,
  CreateClinicalNutritionalAnalysisResultProps,
} from '../../../next/clinical/models';
import { CreateIDiagnosticResult, DiagnosticResult } from '../../../diagnostic_rule';

export interface INextNutritionalAssessmentResult extends EntityPropsBaseType {
  growthIndicatorValues: GrowthIndicatorValue[];
  clinicalAnalysis: ClinicalNutritionalAnalysisResult[];
  biologicalInterpretation: BiologicalAnalysisInterpretation[];
  globalDiagnostics: DiagnosticResult[];
}
export type CreateNextNutritionalAssessmentResult = {
  globalDiagnostics: CreateIDiagnosticResult[]
  growthIndicatorValues: CreateGrowthIndicatorValueProps[];
  clinicalAnalysis: CreateClinicalNutritionalAnalysisResultProps[];
  biologicalInterpretation: CreateBiologicalAnalysisInterpretationProps[];
};

export class NextNutritionalAssessmentResult extends Entity<INextNutritionalAssessmentResult> {
  getGrowthIndicatorValues(): GrowthIndicatorValue[] {
    return this.props.growthIndicatorValues;
  }
  getClinicalAnalysis(): ClinicalNutritionalAnalysisResult[] {
    return this.props.clinicalAnalysis;
  }
  getBiologicalInterpretation(): BiologicalAnalysisInterpretation[] {
    return this.props.biologicalInterpretation;
  }
  getGlobalDiagnostics(): DiagnosticResult[] {
    return this.props.globalDiagnostics;
  }
  changeGlobalDiagnostic(globalDiagnostic: GlobalDiagnostic) {
    this.props.globalDiagnostic = globalDiagnostic;
    this.validate();
  }
  addGrowthIndicatorValues(...growthIndicatorValues: GrowthIndicatorValue[]) {
    for (const growthIndicatorValue of growthIndicatorValues) {
      const growthIndicatorValueIndex =
        this.props.growthIndicatorValues.findIndex(
          growthInd =>
            growthInd.unpack().code === growthIndicatorValue.unpack().code
        );
      if (growthIndicatorValueIndex != -1)
        this.props.growthIndicatorValues[growthIndicatorValueIndex] =
          growthIndicatorValue;
      else this.props.growthIndicatorValues.push(growthIndicatorValue);
    }
    this.validate();
  }
  addClinicalAnalysis(
    ...clinicalAnalysis: ClinicalNutritionalAnalysisResult[]
  ) {
    for (const clinical of clinicalAnalysis) {
      const clinicalIndex = this.props.clinicalAnalysis.findIndex(
        clinic => clinic.getSignCode() === clinical.getSignCode()
      );
      if (clinicalIndex != -1)
        this.props.clinicalAnalysis[clinicalIndex] = clinical;
      else this.props.clinicalAnalysis.push(clinical);
    }
    this.validate();
  }
  addBiologicalAnalysisInterpretations(
    ...biologicalAnalysis: BiologicalAnalysisInterpretation[]
  ) {
    for (const biologicalAnalyze of biologicalAnalysis) {
      const biologicalAnalyzeIndex =
        this.props.biologicalInterpretation.findIndex(
          bioAna => bioAna.unpack().code === biologicalAnalyze.unpack().code
        );
      if (biologicalAnalyzeIndex != -1)
        this.props.biologicalInterpretation[biologicalAnalyzeIndex] =
          biologicalAnalyze;
      else this.props.biologicalInterpretation.push(biologicalAnalyze);
    }
    this.validate();
  }

  removeGrowthIndicatorValue(...growthIndicatorValues: GrowthIndicatorValue[]) {
    for (const growthIndicatorValue of growthIndicatorValues) {
      const index = this.props.growthIndicatorValues.findIndex(growthInd =>
        growthInd.equals(growthIndicatorValue)
      );
      if (index !== -1) this.props.growthIndicatorValues.splice(index, 1);
    }
    this.validate();
  }

  removeClinicalAnalysis(
    ...clinicalAnalysis: ClinicalNutritionalAnalysisResult[]
  ) {
    for (const clinical of clinicalAnalysis) {
      const index = this.props.clinicalAnalysis.findIndex(clinic =>
        clinic.equals(clinical)
      );
      if (index !== -1) this.props.clinicalAnalysis.splice(index, 1);
    }
    this.validate();
  }

  removeBiologicalAnalysisInterpretation(
    ...biologicalInterpretations: BiologicalAnalysisInterpretation[]
  ) {
    for (const biologicalInterpretation of biologicalInterpretations) {
      const index = this.props.biologicalInterpretation.findIndex(analysis =>
        analysis.unpack().code.equals(biologicalInterpretation.unpack().code)
      );
      if (index !== -1) this.props.biologicalInterpretation.splice(index, 1);
    }
    this.validate();
  }

  public validate(): void {
    // Write a validation code if it's need I
    this._isValid = true;
  }
  static create(
    createProps: CreateNextNutritionalAssessmentResult,
    id: AggregateID
  ): Result<NextNutritionalAssessmentResult> {
    try {
      const globalDiagnosticsRes = createProps.globalDiagnostics.map(
        props => DiagnosticResult.create(props)
      );
      const growthIndicatorValuesRes = createProps.growthIndicatorValues.map(
       props =>  GrowthIndicatorValue.create(props)
      );
      const clinicalAnalysisRes = createProps.clinicalAnalysis.map(
        props => ClinicalNutritionalAnalysisResult.create(props)
      );
      const biologicalAnalysisInterpretationRes =
        createProps.biologicalInterpretation.map(
          props => BiologicalAnalysisInterpretation.create(props)
        );
      const combinedRes = Result.combine([
        ...globalDiagnosticsRes,
        ...growthIndicatorValuesRes,
        ...clinicalAnalysisRes,
        ...biologicalAnalysisInterpretationRes,
      ]);
      if (combinedRes.isFailure) return Result.fail(String(combinedRes.err));
      return Result.ok(
        new NextNutritionalAssessmentResult({
          id,
          props: {
            globalDiagnostics: globalDiagnosticsRes.map(valRes => valRes.val),
            growthIndicatorValues: growthIndicatorValuesRes.map(
              valRes => valRes.val
            ),
            clinicalAnalysis: clinicalAnalysisRes.map(valRes => valRes.val),
            biologicalInterpretation: biologicalAnalysisInterpretationRes.map(
              valRes => valRes.val
            ),
          },
        })
      );
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
