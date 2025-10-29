import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { on_going_treatments } from '../repository.expo/db/nutrition_care.schema';

export class OnGoingTreatmentSyncPortLocal extends BaseSQLiteSyncPort<
  'on_going_treatment',
  any,
  typeof on_going_treatments
> {
  readonly entityType = 'on_going_treatment' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, on_going_treatments);
  }
}
