import {
  AdministrationRoute,
} from '@core/constants';

import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { CreateCriterion } from '@/core/shared';
import {
  CreateDosageCase,
  CreateDosageScenario,
} from '@/core/nutrition_care/domain/modules/next';

export const next_medicines = sqliteTable('next_medicines', {
  id: text('id').primaryKey(),
  code: text('code', { length: 50 }).notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  administrationRoutes: text('administration_routes', {
    mode: 'json',
  })
    .$type<AdministrationRoute[]>()
    .notNull(),
  dosageCases: text('dosage_cases', { mode: 'json' })
    .$type<CreateDosageCase[]>()
    .notNull(),
  warnings: text('warnings', { mode: 'json' }).$type<string[]>().notNull(),
  contraindications: text('contraindications', { mode: 'json' })
    .$type<string[]>()
    .notNull(),
  interactions: text('interactions', { mode: 'json' })
    .$type<string[]>()
    .notNull(),
  notes: text('notes', { mode: 'json' }).$type<string[]>().notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// Next Nutritional Product Tables
export const next_nutritional_products = sqliteTable(
  'next_nutritional_products',
  {
    id: text('id').primaryKey(),
    code: text('code', { length: 50 }).notNull().unique(),
    dosageTables: text('dosage_tables', { mode: 'json' })
      .$type<CreateDosageScenario[]>()
      .notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  }
);

export const next_milks = sqliteTable('next_milks', {
  id: text('id').primaryKey(),
  code: text('code', { length: 50 }).notNull().unique(),
  name: text('name').notNull(),
  notes: text('notes', { mode: 'json' }).$type<string[]>().notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// Next Orientation Tables
export const next_orientation_references = sqliteTable(
  'next_orientation_references',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    code: text('code', { length: 50 }).notNull(),
    criteria: text('criteria', { mode: 'json' })
      .$type<CreateCriterion[]>()
      .notNull(),
    treatmentPhase: text('treatment_phase'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  }
);