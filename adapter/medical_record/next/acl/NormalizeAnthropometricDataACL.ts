import { formatError, handleError, Result, UnitCode } from '@shared';

import { INormalizeDataAppService } from '@/core/evaluation';
import {
  AnthropometricRecord,
  INormalizeAnthropometricDataACL,
} from '@/core/medical_record/domain/next';

export class NormalizeAnthropometricDataACL
  implements INormalizeAnthropometricDataACL
{
  constructor(
    private readonly normalizeAnthropometricDataService: INormalizeDataAppService
  ) {}
  async normalize(
    anthropRecord: AnthropometricRecord
  ): Promise<Result<AnthropometricRecord>> {
    try {
      const result =
        await this.normalizeAnthropometricDataService.normalizeAnthropometricData(
          {
            anthropometricMeasures: [
              {
                code: anthropRecord.getCode(),
                ...anthropRecord.getMeasurement(),
              },
            ],
          }
        );
      if ('data' in result) {
        const normalizeRecord = result.data[0];
        const newUnitRes = UnitCode.create(normalizeRecord.unit);
        if (newUnitRes.isFailure)
          return Result.fail(
            formatError(newUnitRes, NormalizeAnthropometricDataACL.name)
          );
        anthropRecord.changeMeasurement({
          value: normalizeRecord.value,
          unit: newUnitRes.val,
        });
        return Result.ok(anthropRecord);
      } else {
        const _errorContent = JSON.parse(result.content);
        return Result.fail(_errorContent);
      }
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
