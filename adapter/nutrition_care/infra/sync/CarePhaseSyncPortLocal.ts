import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { care_phases } from '../repository.expo/db/nutrition_care.schema';

export class CarePhaseSyncPortLocal extends BaseSQLiteSyncPort<
  'care_phase',
  any,
  typeof care_phases
> {
  readonly entityType = 'care_phase' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, care_phases);
  }
}
