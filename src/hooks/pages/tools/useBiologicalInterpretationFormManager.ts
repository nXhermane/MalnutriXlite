import { DynamicFormZodSchemaType, FormSchema } from "@/components/custom";
import { IField } from "@/components/custom/FormField";
import { BiochemicalReferenceDto } from "@/core/evaluation";
import {
  AgeField,
  AgeZodSchema,
  BirthDateField,
  BirthDateToTodayZodSchema,
  SexField,
  SexZodSchema,
  validateWithSchemaPipeline,
} from "@/src/constants/ui";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

export function useBiologicalInterpretationFormManager(
  bioRefs: BiochemicalReferenceDto[] = [],
  withGeneralInfo: boolean = true
) {
  const [fieldList, setFieldList] = useState<IField[]>([]);
  const [zodSchemaList, setZodSchemaList] = useState<z.ZodTypeAny[]>([]);
  const formSchema = useMemo<FormSchema>(() => {
    return [
      ...(withGeneralInfo
        ? [
            {
              section: "Informations généraux",
              fields: [AgeField, SexField],
            },
          ]
        : []),
      { section: "Marqueurs sélectionnées", fields: fieldList },
    ];
  }, [fieldList, withGeneralInfo]);
  const zodValidation = useMemo<DynamicFormZodSchemaType>(() => {
    return {
      validate(data) {
        return validateWithSchemaPipeline(data, [
          ...(withGeneralInfo ? [AgeZodSchema, SexZodSchema] : []),
          ...zodSchemaList,
        ]);
      },
    };
  }, [zodSchemaList, withGeneralInfo]);
  useEffect(() => {
    if (bioRefs.length !== 0) {
      const fields: IField[] = [];
      const zodList: z.ZodTypeAny[] = [];
      for (const findedBiomarker of bioRefs) {
       
        if (findedBiomarker) {
          const field: IField = {
            type: "quantity",
            default: { unit: findedBiomarker.unit, value: 0 },
            label: findedBiomarker.name,
            name: findedBiomarker.code,
            defaultUnit: {
              convertionFactor: 1,
              label: findedBiomarker.unit,
              unit: findedBiomarker.unit,
            },
            unitOptions: [
              {
                convertionFactor: 1,
                label: findedBiomarker.unit,
                unit: findedBiomarker.unit,
              },
            ],
          };
          fields.push(field);
          const zod = z.object({
            [findedBiomarker.code]: z.object({
              unit: z.string(),
              code: z.string(),
              value: z.number(),
            }),
          });
          zodList.push(zod);
        }
      }
      setFieldList(fields);
      setZodSchemaList(zodList);
    }
  }, [ bioRefs]);

  return { formSchema, zodValidation};
}
