import { useEffect, useMemo, useState } from 'react';
import { DataFieldReferenceDto } from '@/core/evaluation';
import { IField } from '@/components/custom/FormField';
import { ConditionResult, FieldDataType } from '@/core/constants';
import z from 'zod';
import { DynamicFormZodSchemaType, FormSchema } from '@/components/custom';
import {
  AgeField,
  AgeZodSchema,
  ClinicalRefCategoryUiData,
  ClinicalSignRefDataCategory,
  DataFieldCategoryUI,
  SexField,
  SexZodSchema,
  validateWithSchemaPipeline,
} from '@/src/constants/ui';

interface UseDataFieldFormOptions {
  /**
   * Préfixe à ajouter aux noms des champs pour éviter les conflits
   */
  fieldPrefix?: string;

  /**
   * Si vrai, rend les champs obligatoires
   * @default false
   */
  required?: boolean;
  /**
   * Si vrai, ajoute les champs d'information générale au formulaire.
   * @default false
   */
  withGeneralInfo?: boolean;
}

export function useDataFieldForm(
  fields: DataFieldReferenceDto[],
  options: UseDataFieldFormOptions = {}
) {
  const {
    fieldPrefix = '',
    required = false,
    withGeneralInfo = false,
  } = options;
  const [formFieldList, setFormFieldList] = useState<IField[]>([]);
  const [zodSchemaList, setZodSchemaList] = useState<z.ZodTypeAny[]>([]);
  const formSchema = useMemo<FormSchema>(() => {
    return [
      ...(withGeneralInfo
        ? [
            {
              section: 'Informations généraux',
              fields: [AgeField, SexField],
            },
          ]
        : []),
      { section: 'Signes cliniques sélectionnés', fields: formFieldList },
    ];
  }, [formFieldList, withGeneralInfo]);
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
    if (fields.length !== 0) {
      const _fields: IField[] = [];
      const _zodList: z.ZodTypeAny[] = [];
      for (const field of fields) {
        switch (field.type) {
          case FieldDataType.INT: {
            _fields.push({
              type: 'number',
              default: field.defaultValue,
              label: field.label,
              name: field.code,
              helperText: field.question,
              isRequire: required,
            });
            _zodList.push(
              z.object({
                [field.code]: z.number().nonnegative(),
              })
            );
            break;
          }
          case FieldDataType.BOOL: {
            _fields.push({
              type: 'radio',
              label: field.label,
              name: field.code,
              default: field.defaultValue === false ? 'no' : 'yes',
              radioOptions: [
                { label: 'Oui', value: 'yes' },
                { label: 'Non', value: 'no' },
              ],
              helperText: field.question,
              isRequire: required,
            });
            _zodList.push(
              z.object({
                [field.code]: z.enum(['no', 'yes']).transform(data => {
                  return data === 'yes';
                }),
              })
            );
            break;
          }
          case FieldDataType.STR: {
            _fields.push({
              type: 'text',
              default: field.defaultValue ?? '',
              label: field.label,
              name: field.code,
              helperText: field.question,
              isRequire: required,
            });
            const schema = z.string().nonempty();
            if (!required) {
              schema.optional();
            }
            _zodList.push(
              z.object({
                [field.code]: schema,
              })
            );
            break;
          }
          case FieldDataType.QUANTITY: {
            const defaultUnit = field.units?.default!;
            const availableUnits = field.units?.available || [];
            _fields.push({
              type: 'quantity',
              name: field.code,
              label: field.label,
              helperText: field.question,
              isRequire: required,
              default: { value: 0, unit: defaultUnit },
              defaultUnit: {
                unit: defaultUnit!,
                convertionFactor: 1,
                label: defaultUnit!,
              },
              unitOptions:
                availableUnits.map(unit => ({
                  unit: unit,
                  convertionFactor: 1,
                  label: unit,
                })) || [],
            });
            _zodList.push(
              z.object({
                [field.code]: z.object({
                  value: z
                    .number()
                    .positive("La valeur d'une quantité doit être positive."),
                  unit: z.enum(availableUnits as any, {
                    errorMap: (issue, ctx) => {
                      return {
                        message: `Unité invalide. Seules les valeurs ${availableUnits.join(',')} sont acceptées.`,
                      };
                    },
                  }),
                }),
              })
            );
            break;
          }
          case FieldDataType.ENUM: {
            _fields.push({
              type: 'select',
              name: field.code,
              label: field.label,
              helperText: field.question,
              isRequire: required,
              default: field.defaultValue ?? field.enum?.[0]?.value,
              selectOptions: field.enum!,
            });
            _zodList.push(
              z.object({
                [field.code]: z.enum(
                  field.enum?.map(val => val.value) || ([] as any)
                ),
              })
            );
            break;
          }
          case FieldDataType.RANGE: {
            _fields.push({
              type: 'number',
              name: field.code,
              label: field.label,
              helperText: field.question,
              isRequire: required,
              default: field.defaultValue as number,
              minValue: field.range?.[0]!,
              maxValue: field.range?.[1],
            });
            _zodList.push(
              z.object({
                [field.code]: z
                  .number()
                  .min(field.range?.[0]!)
                  .max(field.range?.[1]!)
                  .default(field.defaultValue ?? field.range?.[0] ?? 0),
              })
            );
            break;
          }
          default: {
            throw new Error(
              'This data field type is not supported by form generator'
            );
          }
        }
      }
      setFormFieldList(_fields);
      setZodSchemaList(_zodList);
    }
  }, [fields]);

  return {
    formSchema,
    zodValidation,
    /**
     * Extrait les valeurs des champs du formulaire en fonction des noms des champs d'origine
     */
    extractValues: (formValues: Record<string, any>) => {
      if (!fields?.length) return {};

      return fields.reduce<Record<string, any>>((acc, field) => {
        const fieldName = `${fieldPrefix}${field.code}`;
        acc[field.code] = formValues[fieldName];
        return acc;
      }, {});
    },
    /**
     * Prépare les valeurs initiales pour le formulaire
     */
    getInitialValues: () => {
      if (!fields?.length) return {};

      return fields.reduce<Record<string, any>>((acc, field) => {
        acc[field.code] = field.defaultValue;
        return acc;
      }, {});
    },
  };
}
