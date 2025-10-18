import { FormSchema } from "@/components/custom";
import { AdmissionEdemaField, AdmissionWeightField, BirthDateField, BirthDateToTodayZodSchema, CurrentCarePhaseField, CurrentCarePhaseZodSchema, EdemaField, EdemaZodSchema, WeightField, WeightZodSchema } from "./sharedAnthropometricDataForm";
import z from "zod";
import { admissionVariable, AnthroSystemCodes, CLINICAL_SIGNS, ConditionResult } from "@/core/constants";
import { validateWithSchemaPipeline } from "./utils";

export const NutritionalProductDosageFormSchema: FormSchema = [
    {
        fields: [
            BirthDateField,
            CurrentCarePhaseField,
        ],
        section: "Général"
    }, {
        fields: [
            WeightField,
            EdemaField,
        ],
        section: "Actuelle"
    },
    {
        fields: [
            AdmissionWeightField,
            AdmissionEdemaField
        ],
        section: "A l'admission"
    }

]

export const NutritionalProductDosageFromZodSchema = {
    validate(data: any) {
        const zodSchemaLists: z.ZodTypeAny[] = [
            BirthDateToTodayZodSchema,
            z.object({
                [AnthroSystemCodes.WEIGHT]: WeightZodSchema.transform(data => {
                    return data.unit === "kg" ? data.value : data.value / 1000
                })
            }),
            z.object({
                [admissionVariable(AnthroSystemCodes.WEIGHT)]: WeightZodSchema.transform(data => {
                    return data.unit === "kg" ? data.value : data.value / 1000
                })
            }),
            z.object({
                [CLINICAL_SIGNS.EDEMA]: EdemaZodSchema.transform(data => {
                    return data === "yes" ? ConditionResult.True : ConditionResult.False;
                }),
            }),
            z.object({
                [admissionVariable(CLINICAL_SIGNS.EDEMA)]: EdemaZodSchema.transform(data => {
                    return data === "yes" ? ConditionResult.True : ConditionResult.False;
                })
            }),
            CurrentCarePhaseZodSchema
        ]
        return validateWithSchemaPipeline(data, zodSchemaLists);
    }
}