import { DATA_FIELD_CODE_TYPE } from '@/core/constants';
import { handleError, Result } from '@/core/shared';
import { INormalizeDataAppService } from '@/core/evaluation';
import {
  DataFieldResponse,
  DataFieldResponseValue,
  INormalizeDataFieldResponseAcl,
} from '@/core/medical_record/domain/next';

export class NormalizeDataFieldResponseACL
  implements INormalizeDataFieldResponseAcl
{
  constructor(
    private readonly normalizeDataService: INormalizeDataAppService
  ) {}
  async normalize(
    dataFields: DataFieldResponse[]
  ): Promise<
    Result<{ code: DATA_FIELD_CODE_TYPE; value: DataFieldResponseValue }[]>
  > {
    try {
      const request = dataFields.map(field => ({
        code: field.getCode(),
        value: field.getData(),
      }));
      const normalizationResult =
        await this.normalizeDataService.normalizeAndFillDefault({
          data: request,
        });
      if ('data' in normalizationResult) {
        const normalizedFields = normalizationResult.data;
        return Result.ok(
          Object.entries(normalizedFields).map(([code, value]) => ({
            code: code as DATA_FIELD_CODE_TYPE,
            value: value as DataFieldResponseValue,
          }))
        );
      }
      const _errorContent = JSON.parse(normalizationResult.content);
      return Result.fail(_errorContent);
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
