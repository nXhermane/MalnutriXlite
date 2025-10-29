import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import {
  AnthropometricDataPersistenceDto,
  AppetiteTestRecordPersistenceDto,
  BiologicalDataPersistenceDto,
  ComplicationDataPersistenceDto,
  DataFieldResponsePersistenceDto,
  OrientationRecordPersistenceDto,
} from '../../dtos';

/**
 * @version 0.1.7-next
 */
export const next_medical_records = sqliteTable('next_medical_records', {
  id: text('medical_record_id').primaryKey(),
  createdAt: text('created_at', { length: 50 }).notNull(),
  updatedAt: text('updated_at', { length: 50 }).notNull(),
  patientId: text('patient_id', { length: 50 }).notNull(),
  anthropometricData: text('anthropometric_data', { mode: 'json' })
    .$type<AnthropometricDataPersistenceDto[]>()
    .notNull(),
  biologicalData: text('ical_data', { mode: 'json' })
    .$type<BiologicalDataPersistenceDto[]>()
    .notNull(),
  complications: text('complications', { mode: 'json' })
    .$type<ComplicationDataPersistenceDto[]>()
    .notNull(),
  dataFieldsResponse: text('data_fields_response', { mode: 'json' })
    .$type<DataFieldResponsePersistenceDto[]>()
    .notNull(),
  appetiteTests: text('appetite_tests', { mode: 'json' })
    .$type<AppetiteTestRecordPersistenceDto[]>()
    .notNull(),
  orientationRecords: text('orientation_records', { mode: 'json' })
    .$type<OrientationRecordPersistenceDto[]>()
    .notNull(),
});
