import { handleError, left, right, UseCase, Result } from '@shared';
import { GenerateInitialPatientOrientationRequest } from './Request';
import { GenerateInitialPatientOrientationResponse } from './Response';
import {
  IOrientationService,
  OrientationContext,
} from '../../../../../../domain/modules/next/orientation';
import { MedicalRecordVariableTransformerAcl } from '../../../../../../domain/next/core/ports/secondary/acl/MedicalRecordVariableTransformer';
import { DomainDateTime } from '@/core/shared';

export class GenerateInitialPatientOrientationUseCase
  implements
    UseCase<
      GenerateInitialPatientOrientationRequest,
      GenerateInitialPatientOrientationResponse
    >
{
  constructor(
    private readonly medicalRecordVariableTransformerAcl: MedicalRecordVariableTransformerAcl,
    private readonly orientationService: IOrientationService
  ) {}

  async execute(
    request: GenerateInitialPatientOrientationRequest
  ): Promise<GenerateInitialPatientOrientationResponse> {
    try {
      // Générer les variables médicales pour le patient
      const variablesRes =
        await this.medicalRecordVariableTransformerAcl.getVariableByDate(
          request.patientId,
          DomainDateTime.now()
        );

      if (variablesRes.isFailure) {
        return left(variablesRes);
      }

      const variables = variablesRes.val;

      // Convertir les variables en OrientationContext
      const orientationContext =
        this.mapVariablesToOrientationContext(variables);

      // Appeler le use case Orient existant
      const orientationResultRes =
        await this.orientationService.orient(orientationContext);

      if (orientationResultRes.isFailure) {
        return left(orientationResultRes);
      }

      const { code, treatmentPhase } = orientationResultRes.val;

      return right(
        Result.ok({
          code: code.unpack(),
          treatmentPhase: treatmentPhase?.unpack(),
          variables: variables,
        })
      );
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }

  private mapVariablesToOrientationContext(
    variables: Record<string, number | string>
  ): OrientationContext {
    // Cette méthode doit mapper les variables générées vers le contexte d'orientation
    // Les clés exactes dépendent de ce que retourne MedicalRecordVariableTransformerAcl
    // Pour l'instant, on suppose que les variables correspondent aux clés attendues
    return variables as unknown as OrientationContext;
  }
}
