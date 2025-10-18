import {
  AdministrationRoute,
  MEDICINE_CODES,
  MedicineCategory,
} from "@/core/constants";
import { CreateDosageCase } from "@/core/nutrition_care/domain/modules/next";
import { AggregateID } from "@/core/shared";


export interface MedicinePersistenceDto {
  id: AggregateID;
  code: MEDICINE_CODES;
  name: string;
  category: MedicineCategory;
  administrationRoutes: AdministrationRoute[];
  dosageCases: CreateDosageCase[];
  warnings: string[];
  contraindications: string[];
  interactions: string[];
  notes: string[];
  createdAt: string;
  updatedAt: string;
}
